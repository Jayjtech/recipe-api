import express from "express";
import { ENV } from "./config/env.js";
import { db } from "./config/db.js";
import { favoritesTable } from "./db/schema.js";
import { and, eq } from "drizzle-orm";
import job from "./config/cron.js";

const app = express();
const PORT = ENV.PORT;

// Start the cron job to keep the server alive
if (ENV.NODE_ENV === "production") job.start();

app.use(express.json()); //If not added, req.body will be undefined

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Add favorite recipe
app.post("/api/favorites", async (req, res) => {
  try {
    const { userId, recipeId, title, image, cookTime, servings } = req.body;
    if (!userId || !recipeId || !title || !image || !cookTime || !servings) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Logic to add the recipe to the user's favorites
    const newFavorite = await db
      .insert(favoritesTable)
      .values({ userId, recipeId, title, image, cookTime, servings })
      .returning();
    res
      .status(201)
      .json({ message: "Recipe added to favorites", data: newFavorite[0] });
  } catch (error) {
    console.log("Error adding favorite:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/favorites/:userId", async (req, res) => {
  const { userId } = req.params;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId parameter" });
  }

  const userFavorites = await db
    .select()
    .from(favoritesTable)
    .where(eq(favoritesTable.userId, userId));
  res.status(200).json({ data: userFavorites });
});

// Delete favorite recipe
app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {
  try {
    const { userId, recipeId } = req.params;
    if (!userId || !recipeId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    await db
      .delete(favoritesTable)
      .where(
        and(
          eq(favoritesTable.userId, userId),
          eq(favoritesTable.recipeId, parseInt(recipeId))
        )
      );
    res.status(200).json({ message: "Recipe removed from favorites" });
  } catch (error) {
    console.log("Error deleting favorite:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "Server is healthy" });
});
