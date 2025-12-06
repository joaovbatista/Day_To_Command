import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Button, Alert, FlatList } from "react-native";
import { doc, getDoc, deleteDoc, query, where, getDocs, collection } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function EventDetailsScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<any>(null);
  const [showCode, setShowCode] = useState(false);
  const [participants, setParticipants] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) return;
      try {
        const eventRef = doc(db, "events", eventId);
        const eventSnap = await getDoc(eventRef);
        if (eventSnap.exists()) {
          setEvent(eventSnap.data());
        }
      } catch (error) {
        console.error("Erro ao buscar evento:", error);
      }
    };
    fetchEvent();
  }, [eventId]);

  // 🔎 Busca participantes se eu for o criador
  useEffect(() => {
    const fetchParticipants = async () => {
      if (!eventId || !event) return;
      if (event.createdBy !== auth.currentUser?.uid) return;

      try {
        const q = query(collection(db, "eventParticipants"), where("eventId", "==", eventId));
        const snap = await getDocs(q);

        const list: any[] = [];
        for (const docSnap of snap.docs) {
          const data = docSnap.data();
          const userRef = doc(db, "users", data.userId);
          const userSnap = await getDoc(userRef);
          let username = "Desconhecido";
          if (userSnap.exists()) {
            const userData = userSnap.data();
            username = userData?.username || userData?.name || userData?.email || "Desconhecido";
          }
          list.push({ id: docSnap.id, username });
        }

        setParticipants(list);
      } catch (err) {
        console.error("Erro ao buscar participantes:", err);
      }
    };

    fetchParticipants();
  }, [event, eventId]);

  if (!event) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Carregando evento...</Text>
      </View>
    );
  }

  const isOwner = event.createdBy === auth.currentUser?.uid;
  const codeDisplay = showCode ? event.code : "••••••";

  const handleDeleteEvent = () => {
    Alert.alert(
      "Excluir evento",
      "Tem certeza que deseja excluir este evento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "events", eventId));
              Alert.alert("Sucesso", "Evento excluído com sucesso!");
              router.replace("/mainScreen");
            } catch (error) {
              console.error("Erro ao excluir evento:", error);
              Alert.alert("Erro", "Não foi possível excluir o evento.");
            }
          },
        },
      ]
    );
  };

  const handleLeaveEvent = () => {
    Alert.alert(
      "Sair do evento",
      "Tem certeza que deseja sair deste evento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            try {
              const q = query(
                collection(db, "eventParticipants"),
                where("eventId", "==", eventId),
                where("userId", "==", auth.currentUser?.uid)
              );
              const snap = await getDocs(q);

              for (const docSnap of snap.docs) {
                await deleteDoc(doc(db, "eventParticipants", docSnap.id));
              }

              Alert.alert("Sucesso", "Você saiu do evento.");
              router.replace("/mainScreen");
            } catch (error) {
              console.error("Erro ao sair do evento:", error);
              Alert.alert("Erro", "Não foi possível sair do evento.");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.label}>Data: {event.date}</Text>
      <Text style={styles.label}>Local: {event.location}</Text>
      <Text style={styles.label}>Descrição: {event.description}</Text>
      <Text style={styles.label}>Criado por: {event.createdByUsername || "Desconhecido"}</Text>

      {isOwner ? (
        <>
          <Text style={styles.owner}>Você é o criador deste evento</Text>
          <Text style={styles.codeLabel}>Código do evento:</Text>
          <Text selectable style={styles.codeValue}>{codeDisplay}</Text>

          <Button
            title={showCode ? "Ocultar código" : "Revelar código"}
            onPress={() => setShowCode(!showCode)}
          />

          <View style={{ marginTop: 20 }}>
            <Button title="Excluir evento" color="red" onPress={handleDeleteEvent} />
          </View>

          {/* Lista de participantes */}
          <Text style={[styles.label, { marginTop: 30, fontWeight: "bold" }]}>Participantes:</Text>
          {participants.length === 0 ? (
            <Text style={styles.label}>Nenhum participante ainda.</Text>
          ) : (
            <FlatList
              data={participants}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Text style={styles.label}>• {item.username}</Text>
              )}
            />
          )}
        </>
      ) : (
        <View style={styles.leaveContainer}>
          <Button title="Sair do Evento" color="red" onPress={handleLeaveEvent} />
        </View>
      )}

      <View style={{ marginTop: 20 }}>
        <Button title="Voltar" onPress={() => router.back()} />
      </View>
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
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "black",
  },
  label: {
    fontSize: 18,
    marginBottom: 10,
    color: "black",
  },
  owner: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "bold",
    color: "#e91e63",
    textAlign: "center",
    marginBottom: 15,
  },
  codeLabel: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: "bold",
    color: "black",
    textAlign: "center",
  },
  codeValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1a73e8",
    textAlign: "center",
    marginTop: 5,
    marginBottom: 15,
  },
  leaveContainer: {
    marginTop: "auto",
    marginBottom: 30,
  },
});