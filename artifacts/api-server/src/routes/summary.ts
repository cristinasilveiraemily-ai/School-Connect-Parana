import { Router, type IRouter } from "express";
import { db, schoolsTable, reviewsTable, reportsTable, usersTable } from "@workspace/db";
import { count, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const [schoolCount] = await db.select({ count: count() }).from(schoolsTable);
    const [reviewCount] = await db.select({ count: count() }).from(reviewsTable);
    const [reportCount] = await db.select({ count: count() }).from(reportsTable);
    const [userCount] = await db.select({ count: count() }).from(usersTable);

    const topRatedSchools = await db
      .select()
      .from(schoolsTable)
      .orderBy(sql`average_rating DESC`)
      .limit(5);

    const recentReviews = await db
      .select({
        type: sql<string>`'avaliacao'`,
        schoolId: reviewsTable.schoolId,
        date: reviewsTable.createdAt,
      })
      .from(reviewsTable)
      .orderBy(sql`${reviewsTable.createdAt} DESC`)
      .limit(5);

    const recentReports = await db
      .select({
        type: sql<string>`'problema'`,
        schoolId: reportsTable.schoolId,
        date: reportsTable.createdAt,
      })
      .from(reportsTable)
      .orderBy(sql`${reportsTable.createdAt} DESC`)
      .limit(5);

    const allSchools = await db.select().from(schoolsTable);
    const schoolMap = new Map<number, string>();
    for (const s of allSchools) {
      schoolMap.set(s.id, s.name);
    }

    const allActivity = [...recentReviews, ...recentReports]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8)
      .map((item) => ({
        type: item.type,
        schoolName: schoolMap.get(item.schoolId) || "Escola desconhecida",
        date: item.date,
      }));

    res.json({
      totalSchools: schoolCount.count,
      totalReviews: reviewCount.count,
      totalReports: reportCount.count,
      totalUsers: userCount.count,
      topRatedSchools,
      recentActivity: allActivity,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching summary");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

export default router;
