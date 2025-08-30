"use client"
import { openDatabase } from "@/lib/db/copier"
import { divitionTable, subofficeTable } from "@/lib/db/schema"
import { Ionicons } from "@expo/vector-icons"
import { like, or } from "drizzle-orm"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface DivisionCardProps {
  division: typeof divitionTable.$inferSelect
}

const DivisionCard = React.memo(({ division }: DivisionCardProps) => {
  const router = useRouter()

  function handlePress() {
    router.push({
      pathname: "/division/[id]",
      params: { id: division.id.toString() },
    })
  }

  return (
    <Pressable style={styles.divisionCard} onPress={handlePress}>
      <View style={styles.cardContent}>
        <Ionicons name="location" size={24} color="#dc2626" />
        <Text style={styles.cardTitle}>{division.name}</Text>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>
    </Pressable>
  )
})

DivisionCard.displayName = "DivisionCard"

export default function IndexScreen() {
  const [divisions, setDivisions] = useState<(typeof divitionTable.$inferSelect)[] | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<(typeof subofficeTable.$inferSelect)[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null)
      return
    }

    try {
      setSearchLoading(true)
      const database = await openDatabase()
      const results = await database
        .select()
        .from(subofficeTable)
        .where(or(like(subofficeTable.name, `%${searchQuery}%`), like(subofficeTable.code, `%${searchQuery}%`)))
        .limit(20)

      setSearchResults(results)
    } catch (err) {
      console.error("Search error:", err)
      Alert.alert("Error", "Failed to search postal codes")
    } finally {
      setSearchLoading(false)
    }
  }

  const handleTrackTrace = () => {
    Alert.alert("Coming Soon", "Track & Trace feature will be available soon!")
  }

  const handleRetry = async () => {
    setError(null)
    setLoading(true)
    try {
      const database = await openDatabase()
      const result = await database.select().from(divitionTable)
      setDivisions(result)
    } catch (err) {
      console.error("Error fetching divisions:", err)
      setError("Failed to load divisions")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    async function fetchDivisions() {
      try {
        setLoading(true)
        setError(null)
        const database = await openDatabase()
        const result = await database.select().from(divitionTable)

        if (isMounted) {
          setDivisions(result)
        }
      } catch (err) {
        console.error("Error fetching divisions:", err)
        if (isMounted) {
          setError("Failed to load divisions")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchDivisions()

    return () => {
      isMounted = false
    }
  }, [])

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator animating={true} size={50} color="#dc2626" />
        <Text style={styles.loadingText}>Loading BDPost...</Text>
      </SafeAreaView>
    )
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <Ionicons name="mail" size={32} color="#fff" />
            <Text style={styles.logoText}>BDPost</Text>
          </View>
          <Text style={styles.subtitle}>Postalcode and Tracking</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Find Postal Code</Text>
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by postal code or office name"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
            </View>
            <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={searchLoading}>
              {searchLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.searchButtonText}>Search</Text>
              )}
            </TouchableOpacity>
          </View>

          {searchResults && (
            <View style={styles.searchResults}>
              <Text style={styles.resultsTitle}>Search Results ({searchResults.length})</Text>
              {searchResults.map((result) => (
                <View key={result.id} style={styles.resultCard}>
                  <View style={styles.resultInfo}>
                    <Text style={styles.resultName}>{result.name}</Text>
                    <Text style={styles.resultCode}>Postal Code: {result.code}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>Services</Text>
          <TouchableOpacity style={styles.serviceCard} onPress={handleTrackTrace}>
            <View style={styles.serviceContent}>
              <Ionicons name="cube" size={24} color="#16a34a" />
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceTitle}>Track & Trace</Text>
                <Text style={styles.serviceSubtitle}>Coming Soon</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.divisionsSection}>
          <Text style={styles.sectionTitle}>Browse by Division</Text>
          {divisions && divisions.length > 0 ? (
            divisions.map((division) => <DivisionCard key={division.id} division={division} />)
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>No divisions found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#dc2626",
    paddingBottom: 20,
  },
  headerTop: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  logoText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginLeft: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#fecaca",
    fontWeight: "500",
  },
  content: {
    flex: 1,
  },
  searchSection: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#1f2937",
  },
  searchButton: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 80,
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  searchResults: {
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  resultCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#16a34a",
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 4,
  },
  resultCode: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500",
  },
  servicesSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  serviceCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  serviceContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  serviceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    marginBottom: 2,
  },
  serviceSubtitle: {
    fontSize: 14,
    color: "#6b7280",
  },
  divisionsSection: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  divisionCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
    flex: 1,
    marginLeft: 12,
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
    paddingTop: 50,
  },
  noDataText: {
    fontSize: 16,
    color: "#666",
  },
})
