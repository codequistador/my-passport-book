-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_BackgroundImage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "backgroundSize" TEXT NOT NULL DEFAULT 'cover',
    "backgroundPosition" TEXT NOT NULL DEFAULT 'center',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BackgroundImage_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_BackgroundImage" ("createdAt", "description", "id", "imageUrl", "isActive", "name", "updatedAt", "uploadedBy") SELECT "createdAt", "description", "id", "imageUrl", "isActive", "name", "updatedAt", "uploadedBy" FROM "BackgroundImage";
DROP TABLE "BackgroundImage";
ALTER TABLE "new_BackgroundImage" RENAME TO "BackgroundImage";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
