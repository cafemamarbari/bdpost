"use client"
import { openDatabase } from '@/lib/db/copier'
import { districtTable, divitionTable } from '@/lib/db/schema'
import { Ionicons } from "@expo/vector-icons"
import { eq } from "drizzle-orm"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import React, { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface DistrictCardProps {
  district: typeof districtTable.$inferSelect
}

const DistrictCard = React.memo(({ district }: DistrictCardProps) => {
  const router = useRouter()

  function handlePress() {
    router.push({
      pathname: "/district/[id]",
      params: { id: district.id.toString() },
    })
  }

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.cardContent}>
        <Ionicons name="business" size={24} color="#4caf50" />
        <Text style={styles.cardTitle}>{district.name}</Text>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>
    </Pressable>
  )
})

DistrictCard.displayName = "DistrictCard"

interface DistrictListProps {
  districts: (typeof districtTable.$inferSelect)[]
}

const DistrictList = React.memo(({ districts }: DistrictListProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} removeClippedSubviews={true}>
        {districts.length > 0 ? (
          districts.map((district) => <DistrictCard key={district.id} district={district} />)
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>No districts found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
})

DistrictList.displayName = "DistrictList"

export default function DivisionScreen() {
  const [districts, setDistricts] = useState<(typeof districtTable.$inferSelect)[] | null>(null)
  const [divisionName, setDivisionName] = useState<string>("")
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
        setError("Invalid division ID")
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const database = await openDatabase()

        // Fetch division name
        const division = await database
          .select()
          .from(divitionTable)
          .where(eq(divitionTable.id, Number.parseInt(id)))
          .limit(1)

        // Fetch districts
        const districtsResult = await database
          .select()
          .from(districtTable)
          .where(eq(districtTable.divition_id, Number.parseInt(id)))

        if (isMounted) {
          setDivisionName(division[0]?.name || "Division")
          setDistricts(districtsResult)
        }
      } catch (err) {
        console.error("Error fetching districts:", err)
        if (isMounted) {
          setError("Failed to load district data")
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
        <ActivityIndicator animating={true} size={50} color="#4caf50" />
        <Text style={styles.loadingText}>Loading districts...</Text>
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
          title: divisionName,
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />
      <DistrictList districts={districts || []} />
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
    color: "#d32f2f",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#4caf50",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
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
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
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
    color: "#333",
    flex: 1,
    marginLeft: 12,
  },
  backButton: {
    paddingLeft: 10,
  },
})
