import { Router, type IRouter } from "express";
import { db, reviewsTable, schoolsTable, usersTable } from "@workspace/db";
import { eq, avg, count } from "drizzle-orm";

const router: IRouter = Router();

router.post("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) {
      res.status(401).json({ error: "Você precisa estar logado para avaliar" });
      return;
    }

    const { schoolId, rating, comment } = req.body;

    if (!schoolId || !rating || !comment) {
      res.status(400).json({ error: "Todos os campos são obrigatórios" });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: "Nota deve ser entre 1 e 5" });
      return;
    }

    const [review] = await db.insert(reviewsTable).values({
      schoolId,
      userId,
      rating,
      comment,
    }).returning();

    const statsResult = await db
      .select({
        avg: avg(reviewsTable.rating),
        count: count(reviewsTable.id),
      })
      .from(reviewsTable)
      .where(eq(reviewsTable.schoolId, schoolId));

    const newAvg = parseFloat(statsResult[0].avg || "0");
    const newCount = statsResult[0].count;

    await db.update(schoolsTable)
      .set({ averageRating: newAvg, reviewCount: newCount })
      .where(eq(schoolsTable.id, schoolId));

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    res.status(201).json({
      id: review.id,
      schoolId: review.schoolId,
      userId: review.userId,
      userName: user?.name || "Usuário",
      userRole: user?.role || "aluno",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error creating review");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

export default router;
