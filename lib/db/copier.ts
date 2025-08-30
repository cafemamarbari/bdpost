import { drizzle } from "drizzle-orm/expo-sqlite"
import { Asset } from "expo-asset"
import * as FileSystem from "expo-file-system"
import * as SQLite from "expo-sqlite"

let dbInstance: ReturnType<typeof drizzle> | null = null

export async function openDatabase() {
  // to return cached instance ifc cache available
  if (dbInstance) {
    return dbInstance
  }

  const dbDirectory = FileSystem.documentDirectory + "SQLite/"
  const dbPath = dbDirectory + "bdpost.db"

  try {
    // Check if the database file exists and is valid (not zero size)
    const dbFile = await FileSystem.getInfoAsync(dbPath)
    const shouldCopy = !dbFile.exists || dbFile.size === 0

    if (shouldCopy) {
      console.log("Database is missing or empty. Copying from asset...")

      // Ensure directory exists
      const dirInfo = await FileSystem.getInfoAsync(dbDirectory)
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dbDirectory, { intermediates: true })
      }

      // Copy from bundled asset
       
      const asset = Asset.fromModule(require("../../assets/bdpost.db"))
      await asset.downloadAsync()

      if (asset.localUri) {
        await FileSystem.copyAsync({
          from: asset.localUri,
          to: dbPath,
        })
      } else {
        throw new Error("Asset localUri is null")
      }
    } else {
      console.log("Database already exists and is not empty.")
    }

    const openDbFile = SQLite.openDatabaseSync("bdpost.db")
    dbInstance = drizzle(openDbFile)

    return dbInstance
  } catch (error) {
    console.error("Database initialization error:", error)
    throw error
  }
}

// Reset database for testing or reinitializing
export function resetDatabaseInstance() {
  dbInstance = null
}
