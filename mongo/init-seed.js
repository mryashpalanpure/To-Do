// Automatically executed by the MongoDB container on first database initialization
const dbName = process.env.MONGO_INITDB_DATABASE || 'mern_tasks';
const targetDb = db.getSiblingDB(dbName);

if (targetDb.tasks.countDocuments() === 0) {
  const now = new Date();
  targetDb.tasks.insertMany([
    {
      title: 'Review 3-tier architecture',
      description: 'Verify Nginx presentation tier, Express API tier, and MongoDB data tier communicate over mern-network.',
      status: 'done',
      priority: 'medium',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      title: 'Inspect multi-stage Docker images',
      description: 'Compare build stage sizes against final production alpine images.',
      status: 'in-progress',
      priority: 'high',
      dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
    },
    {
      title: 'Add your first custom task',
      description: 'Use the New Task button to test creating, updating, filtering, and deleting records in MongoDB.',
      status: 'todo',
      priority: 'low',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}
