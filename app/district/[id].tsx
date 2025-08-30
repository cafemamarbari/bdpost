"use client"
import { openDatabase } from '@/lib/db/copier'
import { districtTable, thanaTable } from '@/lib/db/schema'
import { Ionicons } from "@expo/vector-icons"
import { eq } from "drizzle-orm"
import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import React, { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface ThanaCardProps {
  thana: typeof thanaTable.$inferSelect
}

const ThanaCard = React.memo(({ thana }: ThanaCardProps) => {
  const router = useRouter()

  function handlePress() {
    router.push({
      pathname: "/thana/[id]",
      params: { id: thana.id.toString() },
    })
  }

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.cardContent}>
        <Ionicons name="map" size={24} color="#ff9800" />
        <Text style={styles.cardTitle}>{thana.name}</Text>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>
    </Pressable>
  )
})

ThanaCard.displayName = "ThanaCard"

interface ThanaListProps {
  thanas: (typeof thanaTable.$inferSelect)[]
}

const ThanaList = React.memo(({ thanas }: ThanaListProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} removeClippedSubviews={true}>
        {thanas.length > 0 ? (
          thanas.map((thana) => <ThanaCard key={thana.id} thana={thana} />)
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>No thanas found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
})

ThanaList.displayName = "ThanaList"

export default function DistrictScreen() {
  const [thanas, setThanas] = useState<(typeof thanaTable.$inferSelect)[] | null>(null)
  const [districtName, setDistrictName] = useState<string>("")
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
        setError("Invalid district ID")
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const database = await openDatabase()

        // Fetch district name
        const district = await database
          .select()
          .from(districtTable)
          .where(eq(districtTable.id, Number.parseInt(id)))
          .limit(1)

        // Fetch thanas
        const thanasResult = await database
          .select()
          .from(thanaTable)
          .where(eq(thanaTable.district_id, Number.parseInt(id)))

        if (isMounted) {
          setDistrictName(district[0]?.name || "District")
          setThanas(thanasResult)
        }
      } catch (err) {
        console.error("Error fetching thanas:", err)
        if (isMounted) {
          setError("Failed to load thana data")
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
        <ActivityIndicator animating={true} size={50} color="#ff9800" />
        <Text style={styles.loadingText}>Loading thanas...</Text>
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
          title: districtName,
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
          ),
        }}
      />
      <ThanaList thanas={thanas || []} />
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
    backgroundColor: "#ff9800",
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
