import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

interface EventData {
  id: string;
  title: string;
  date: string;
  createdBy: string;
}

export default function MyEventsScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<EventData[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) return;

      try {
        const eventList: EventData[] = [];

        // 🔎 Busca participações do usuário
        const qParticipants = query(collection(db, "eventParticipants"), where("userId", "==", user.uid));
        const snapshotParticipants = await getDocs(qParticipants);

        for (const participantDoc of snapshotParticipants.docs) {
          const eventId = participantDoc.data().eventId;
          const eventRef = doc(db, "events", eventId);
          const eventSnap = await getDoc(eventRef);

          if (eventSnap.exists()) {
            const data = eventSnap.data() as any;
            eventList.push({
              id: eventSnap.id,
              title: data.title ?? "",
              date: data.date ?? "-",
              createdBy: data.createdBy ?? "",
            });
          }
        }

        // 🔎 Busca eventos criados pelo usuário
        const qCreated = query(collection(db, "events"), where("createdBy", "==", user.uid));
        const snapshotCreated = await getDocs(qCreated);

        for (const eventDoc of snapshotCreated.docs) {
          const data = eventDoc.data() as any;
          eventList.push({
            id: eventDoc.id,
            title: data.title ?? "",
            date: data.date ?? "-",
            createdBy: data.createdBy ?? "",
          });
        }

        setEvents(eventList);
      } catch (error) {
        console.error("Erro ao buscar eventos:", error);
      }
    };

    fetchEvents();
  }, []);

  const renderItem = ({ item }: { item: EventData }) => {
    if (item.id === "empty") {
      return (
        <View style={styles.row}>
          <Text style={[styles.cell, styles.emptyCell]}>Nenhum evento ativo</Text>
          <Text style={styles.cell}>-</Text>
        </View>
      );
    }

    const isOwner = item.createdBy === user?.uid;

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => router.push({ pathname: "/eventDetails", params: { eventId: item.id } })}
      >
        <Text style={[styles.cell, isOwner && styles.ownerCell]}>{item.title}</Text>
        <Text style={styles.cell}>{item.date}</Text>
      </TouchableOpacity>
    );
  };

  const dataForList: EventData[] =
    events.length > 0
      ? events
      : [{ id: "empty", title: "Nenhum evento ativo", date: "-", createdBy: "" }];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meus Eventos</Text>

      {/* Cabeçalho da tabela */}
      <View style={styles.header}>
        <Text style={[styles.cell, styles.headerCell]}>Nome do Evento</Text>
        <Text style={[styles.cell, styles.headerCell]}>Data</Text>
      </View>

      <FlatList
        data={dataForList}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#a5a5a5ff",
    paddingHorizontal: 20,
    paddingTop: 70,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "black",
  },
  header: {
    flexDirection: "row",
    borderBottomWidth: 2,
    borderColor: "#000",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  cell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    color: "black",
  },
  headerCell: {
    fontWeight: "bold",
    backgroundColor: "#ddd",
  },
  ownerCell: {
    backgroundColor: "#00ffc8ff",
    fontWeight: "bold",
  },
  emptyCell: {
    fontStyle: "italic",
    color: "#555",
    backgroundColor: "#eee",
  },
  listContent: {
    marginTop: 20,
    paddingBottom: 20,
  },
});