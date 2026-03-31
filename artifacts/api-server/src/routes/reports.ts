import { Router, type IRouter } from "express";
import { db, reportsTable, schoolsTable, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { schoolId } = req.query as { schoolId?: string };

    let reports;
    if (schoolId) {
      reports = await db
        .select({
          id: reportsTable.id,
          schoolId: reportsTable.schoolId,
          userId: reportsTable.userId,
          userName: usersTable.name,
          title: reportsTable.title,
          description: reportsTable.description,
          category: reportsTable.category,
          status: reportsTable.status,
          createdAt: reportsTable.createdAt,
        })
        .from(reportsTable)
        .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
        .where(eq(reportsTable.schoolId, parseInt(schoolId)))
        .orderBy(sql`${reportsTable.createdAt} DESC`);
    } else {
      reports = await db
        .select({
          id: reportsTable.id,
          schoolId: reportsTable.schoolId,
          userId: reportsTable.userId,
          userName: usersTable.name,
          title: reportsTable.title,
          description: reportsTable.description,
          category: reportsTable.category,
          status: reportsTable.status,
          createdAt: reportsTable.createdAt,
        })
        .from(reportsTable)
        .leftJoin(usersTable, eq(reportsTable.userId, usersTable.id))
        .orderBy(sql`${reportsTable.createdAt} DESC`);
    }

    res.json(reports);
  } catch (err) {
    req.log.error({ err }, "Error fetching reports");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.post("/", async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    if (!userId) {
      res.status(401).json({ error: "Você precisa estar logado para reportar um problema" });
      return;
    }

    const { schoolId, title, description, category } = req.body;

    if (!schoolId || !title || !description || !category) {
      res.status(400).json({ error: "Todos os campos são obrigatórios" });
      return;
    }

    const [report] = await db.insert(reportsTable).values({
      schoolId,
      userId,
      title,
      description,
      category,
    }).returning();

    await db.update(schoolsTable)
      .set({ reportCount: sql`${schoolsTable.reportCount} + 1` })
      .where(eq(schoolsTable.id, schoolId));

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    res.status(201).json({
      id: report.id,
      schoolId: report.schoolId,
      userId: report.userId,
      userName: user?.name || "Usuário",
      title: report.title,
      description: report.description,
      category: report.category,
      status: report.status,
      createdAt: report.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error creating report");
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

export default router;
