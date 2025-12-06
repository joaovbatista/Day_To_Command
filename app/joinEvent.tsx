import { useRouter } from "expo-router";
import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { collection, query, where, getDocs, addDoc, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function JoinEventScreen() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleJoinEvent = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Atenção", "Você precisa estar logado para entrar em um evento.");
        return;
      }

      // 🔎 Busca evento pelo código
      const q = query(collection(db, "events"), where("code", "==", code.trim().toUpperCase()));
      const snap = await getDocs(q);

      if (snap.empty) {
        Alert.alert("Erro", "Nenhum evento encontrado com esse código.");
        return;
      }

      const eventDoc = snap.docs[0];
      const eventData = eventDoc.data();

      // 🔎 Busca dados do criador do evento na coleção "users"
      let creatorName = "Desconhecido";
      try {
        const creatorDoc = await getDoc(doc(db, "users", eventData.createdBy));
        if (creatorDoc.exists()) {
          const creatorData = creatorDoc.data();
          creatorName = creatorData?.username || creatorData?.name || creatorData?.email || "Desconhecido";
        }
      } catch (err) {
        console.error("Erro ao buscar criador:", err);
      }

      // 🪧 Janela de confirmação
      Alert.alert(
        "Confirmar entrada",
        `Evento: ${eventData.title}\n\nDescrição: ${eventData.description}\nData: ${eventData.date}\nLocal: ${eventData.location}\nCriado por: ${creatorName}\n\nDeseja entrar neste evento?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Entrar",
            onPress: async () => {
              try {
                await addDoc(collection(db, "eventParticipants"), {
                  eventId: eventDoc.id,
                  userId: user.uid,
                  joinedAt: new Date(),
                });
                Alert.alert("Sucesso", "Você entrou no evento!");
                router.replace("/mainScreen");
              } catch (err) {
                console.error("Erro ao entrar no evento:", err);
                Alert.alert("Erro", "Não foi possível entrar no evento.");
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error("Erro ao buscar evento:", error);
      Alert.alert("Erro", "Não foi possível buscar o evento.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Entrar em um Evento</Text>

      <TextInput
        placeholder="Digite o código do evento"
        value={code}
        onChangeText={setCode}
        style={styles.input}
        autoCapitalize="characters"
      />

      <Button title="Entrar" onPress={handleJoinEvent} />

      <View style={{ marginTop: 10 }}>
        <Button title="Voltar à Tela Principal" onPress={() => router.replace("/mainScreen")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#a5a5a5ff",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "black",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
    textAlign: "center",
  },
});