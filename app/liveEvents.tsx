import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function LiveEventsScreen() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          setEvents([]);
          setLoading(false);
          return;
        }

        // 🔎 Pega a data de hoje no formato dd/mm/yyyy
        const today = new Date();
        const day = String(today.getDate()).padStart(2, "0");
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const year = today.getFullYear();
        const todayStr = `${day}/${month}/${year}`;

        // 1) Busca eventos de hoje
        const qEvents = query(collection(db, "events"), where("date", "==", todayStr));
        const snapEvents = await getDocs(qEvents);

        const todayEvents: any[] = [];
        snapEvents.forEach((docSnap) => {
          todayEvents.push({ id: docSnap.id, ...docSnap.data() });
        });

        // 2) Busca participações do usuário
        const qParticipants = query(
          collection(db, "eventParticipants"),
          where("userId", "==", user.uid)
        );
        const snapParticipants = await getDocs(qParticipants);

        const myEventIds = snapParticipants.docs.map((d) => d.data().eventId);

        // 3) Filtra eventos de hoje que o usuário participa OU criou
        const filteredEvents = todayEvents.filter(
          (ev) => myEventIds.includes(ev.id) || ev.createdBy === user.uid
        );

        setEvents(filteredEvents);
      } catch (err) {
        console.error("Erro ao buscar eventos ao vivo:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Carregando eventos...</Text>
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Você não tem eventos ao vivo hoje.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meus Eventos ao Vivo de Hoje</Text>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.eventCard}>
            <Text style={styles.eventTitle}>{item.title}</Text>
            <Text style={styles.eventInfo}>Local: {item.location}</Text>
            <Text style={styles.eventInfo}>Descrição: {item.description}</Text>
            <Text style={styles.eventInfo}>
              Criado por: {item.createdByUsername || "Desconhecido"}
            </Text>
          </View>
        )}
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
  eventCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#1a73e8",
  },
  eventInfo: {
    fontSize: 16,
    marginBottom: 3,
    color: "black",
  },
});