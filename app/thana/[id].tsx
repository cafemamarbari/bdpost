"use client"
import { openDatabase } from "@/lib/db/copier"
import { subofficeTable, thanaTable } from "@/lib/db/schema"
import { Ionicons } from "@expo/vector-icons"
import { eq } from "drizzle-orm"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function ThanaScreen() {
  const [suboffices, setSuboffices] = useState<(typeof subofficeTable.$inferSelect)[] | null>(null)
  const [thanaName, setThanaName] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const handleBack = useCallback(() => {
    router.back()
  }, [router])

  useEffect(() => {
    let isMounted = true

    async function fetchData() {
      if (!id) {
        setError("Invalid thana ID")
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const database = await openDatabase()

        // Fetch thana name
        const thana = await database
          .select()
          .from(thanaTable)
          .where(eq(thanaTable.id, Number.parseInt(id)))
          .limit(1)

        // Fetch suboffices
        const subofficesResult = await database
          .select()
          .from(subofficeTable)
          .where(eq(subofficeTable.thana_id, Number.parseInt(id)))

        if (isMounted) {
          setThanaName(thana[0]?.name || "Thana")
          setSuboffices(subofficesResult)
        }
      } catch (err) {
        console.error("Error fetching suboffices:", err)
        if (isMounted) {
          setError("Failed to load sub-office data")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchData()

    return () => {
      isMounted = false
    }
  }, [id])

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator animating={true} size={50} color="#dc2626" />
        <Text style={styles.loadingText}>Loading post offices...</Text>
      </SafeAreaView>
    )
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => window.location.reload()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: `${thanaName} Post Offices`,
          headerShown: true,
          headerStyle: { backgroundColor: "#dc2626" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          ),
        }}
      />
      <SafeAreaView style={styles.container}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableTitle}>Post Offices in {thanaName}</Text>
          <Text style={styles.tableSubtitle}>{suboffices?.length || 0} offices found</Text>
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow}>
            <Text style={styles.tableHeaderText}>Office Name</Text>
            <Text style={styles.tableHeaderText}>Postal Code</Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} removeClippedSubviews={true}>
            {suboffices && suboffices.length > 0 ? (
              suboffices.map((suboffice, index) => (
                <View key={suboffice.id} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                  <View style={styles.nameCell}>
                    <Ionicons name="storefront" size={16} color="#dc2626" />
                    <Text style={styles.officeName}>{suboffice.name}</Text>
                  </View>
                  <View style={styles.codeCell}>
                    <Text style={styles.officeCode}>{suboffice.code}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.noDataContainer}>
                <Ionicons name="document-outline" size={48} color="#9ca3af" />
                <Text style={styles.noDataText}>No post offices found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  tableHeader: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tableTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 4,
  },
  tableSubtitle: {
    fontSize: 14,
    color: "#6b7280",
  },
  tableContainer: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#dc2626",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
    alignItems: "center",
  },
  evenRow: {
    backgroundColor: "#fff",
  },
  oddRow: {
    backgroundColor: "#f9fafb",
  },
  nameCell: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  officeName: {
    fontSize: 15,
    color: "#1f2937",
    fontWeight: "500",
    marginLeft: 8,
    flex: 1,
  },
  codeCell: {
    flex: 1,
    alignItems: "center",
  },
  officeCode: {
    fontSize: 15,
    color: "#dc2626",
    fontWeight: "bold",
    backgroundColor: "#fef2f2",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#dc2626",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  noDataContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  noDataText: {
    fontSize: 16,
    color: "#9ca3af",
    marginTop: 12,
  },
  backButton: {
    paddingLeft: 10,
  },
})
