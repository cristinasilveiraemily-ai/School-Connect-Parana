import { Router, type IRouter } from "express";
import { db, schoolsTable, reviewsTable, reportsTable, usersTable } from "@workspace/db";
import { eq, like, ilike, and, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { search, city } = req.query as { search?: string; city?: string };

    let conditions: any[] = [];

    if (search) {
      conditions.push(ilike(schoolsTable.name, `%${search}%`));
    }
    if (city) {
      conditions.push(ilike(schoolsTable.city, `%${city}%`));
    }

    const schools = conditions.length > 0
      ? await db.select().from(schoolsTable).where(and(...conditions))
      : await db.select().from(schoolsTable);

    res.json(schools);
  } catch (err) {
    req.log.error({ err }, "Error fetching schools");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, id)).limit(1);

    if (!school) {
      res.status(404).json({ error: "Escola não encontrada" });
      return;
    }

    res.json(school);
  } catch (err) {
    req.log.error({ err }, "Error fetching school");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.get("/:id/reviews", async (req, res) => {
  try {
    const schoolId = parseInt(req.params.id);

    const reviews = await db
      .select({
        id: reviewsTable.id,
        schoolId: reviewsTable.schoolId,
        userId: reviewsTable.userId,
        userName: usersTable.name,
        userRole: usersTable.role,
        rating: reviewsTable.rating,
        comment: reviewsTable.comment,
        createdAt: reviewsTable.createdAt,
      })
      .from(reviewsTable)
      .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
      .where(eq(reviewsTable.schoolId, schoolId))
      .orderBy(sql`${reviewsTable.createdAt} DESC`);

    res.json(reviews);
  } catch (err) {
    req.log.error({ err }, "Error fetching school reviews");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.get("/:id/stats", async (req, res) => {
  try {
    const schoolId = parseInt(req.params.id);
    const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId)).limit(1);

    if (!school) {
      res.status(404).json({ error: "Escola não encontrada" });
      return;
    }

    const reviews = await db.select().from(reviewsTable).where(eq(reviewsTable.schoolId, schoolId));

    const ratingDistribution: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    for (const review of reviews) {
      const key = String(review.rating);
      ratingDistribution[key] = (ratingDistribution[key] || 0) + 1;
    }

    const reports = await db.select().from(reportsTable).where(eq(reportsTable.schoolId, schoolId));
    const categoryCounts: Record<string, number> = {};
    for (const report of reports) {
      categoryCounts[report.category] = (categoryCounts[report.category] || 0) + 1;
    }
    const commonIssues = Object.entries(categoryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([cat]) => cat);

    res.json({
      schoolId,
      averageRating: school.averageRating,
      reviewCount: school.reviewCount,
      reportCount: school.reportCount,
      ratingDistribution,
      commonIssues,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching school stats");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

export default router;
