import { useRouter } from "expo-router";
import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { collection, addDoc, query, where, getDocs, doc, writeBatch, getDoc } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function CreateEventScreen() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(""); // formato dd/mm/yyyy
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);

  const generateEventCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  const formatDateInput = (text: string) => {
    // remove tudo que não for número
    let cleaned = text.replace(/\D/g, "");

    // limita a 8 dígitos (ddmmyyyy)
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);

    // adiciona as barras automaticamente
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = cleaned.slice(0, 2) + "/" + cleaned.slice(2);
    }
    if (cleaned.length > 4) {
      formatted = formatted.slice(0, 5) + "/" + formatted.slice(5);
    }

    setDate(formatted);
  };

  const createNewEvent = async (userUid: string) => {
    const eventCode = generateEventCode();

    const userDoc = await getDoc(doc(db, "users", userUid));
    const userData = userDoc.exists() ? userDoc.data() : null;

    // 🔎 Calcula expiresAt (um dia após a data informada)
    let expiresAt = null;
    try {
      const [day, month, year] = date.split("/");
      const eventDate = new Date(Number(year), Number(month) - 1, Number(day));
      const nextDay = new Date(eventDate);
      nextDay.setDate(eventDate.getDate() + 1);
      expiresAt = nextDay;
    } catch (err) {
      console.warn("Data inválida, não foi possível calcular expiresAt");
    }

    await addDoc(collection(db, "events"), {
      title,
      description,
      date, // salvo como string dd/mm/yyyy
      location,
      createdAt: new Date(),
      createdBy: userUid,
      createdByUsername: userData?.username || "Usuário",
      createdByName: userData?.name || "",
      createdByEmail: userData?.email || "",
      code: eventCode,
      expiresAt,
    });
  };

  const handleCreateEvent = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Atenção", "Você precisa estar logado para criar um evento.");
        setLoading(false);
        return;
      }

      const q = query(collection(db, "events"), where("createdBy", "==", user.uid));
      const snap = await getDocs(q);

      if (snap.size > 0) {
        Alert.alert(
          "Você já tem um evento ativo",
          "Ao criar um novo evento, o atual será excluído. Deseja continuar?",
          [
            { text: "Cancelar", style: "cancel", onPress: () => setLoading(false) },
            {
              text: "Continuar",
              style: "destructive",
              onPress: async () => {
                try {
                  const batch = writeBatch(db);
                  snap.forEach((docSnap) => {
                    batch.delete(doc(db, "events", docSnap.id));
                  });
                  await batch.commit();

                  await createNewEvent(user.uid);
                  Alert.alert("Sucesso", "Evento criado com sucesso!");
                  router.replace("/mainScreen");
                } catch (err) {
                  Alert.alert("Erro", "Não foi possível concluir a operação.");
                } finally {
                  setLoading(false);
                }
              },
            },
          ]
        );
      } else {
        await createNewEvent(user.uid);
        Alert.alert("Sucesso", "Evento criado com sucesso!");
        router.replace("/mainScreen");
        setLoading(false);
      }
    } catch (error: any) {
      Alert.alert("Erro", "Erro ao criar evento: " + (error?.message ?? "tente novamente"));
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Criar Evento</Text>

      <TextInput placeholder="Título do evento" value={title} onChangeText={setTitle} style={styles.input} />
      <TextInput placeholder="Descrição" value={description} onChangeText={setDescription} style={styles.input} />

      {/* Campo de data com teclado numérico e máscara automática */}
      <TextInput
        placeholder="Data (dd/mm/aaaa)"
        value={date}
        onChangeText={formatDateInput}
        style={styles.input}
        keyboardType="numeric"
        maxLength={10} // dd/mm/yyyy
      />

      <TextInput placeholder="Local" value={location} onChangeText={setLocation} style={styles.input} />

      <Button title={loading ? "Processando..." : "Salvar Evento"} onPress={handleCreateEvent} disabled={loading} />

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
    textAlign: "center", // título continua centralizado
    color: "black",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
    // ❌ removido textAlign: "center"
  },
});
