import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import React from "react";
import { Alert, Button, Image, StyleSheet, Text, View } from "react-native";
import { auth } from "../firebaseConfig";

export default function MainScreen() {
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      "Confirmação",
      "Tem certeza que deseja sair da conta?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace("/");
            } catch (error) {
              console.error("Erro ao sair:", error);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/main-logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <Text style={styles.title}>Tela Principal</Text>

      {/* 🔴 Novo botão: Eventos ao Vivo */}
      <View style={styles.buttonContainer}>
        <Button
          title="Eventos ao Vivo 🔴"
          onPress={() => router.push("/liveEvents")}
        />
      </View>
      
      <View style={styles.buttonContainer}>
        <Button
          title="Eventos que estou participando"
          onPress={() => router.push("/myEvents")}
        />
      </View>
      
      <View style={styles.buttonContainer}>
        <Button
          title="Entrar em um evento"
          onPress={() => router.push("/joinEvent")}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="Criar um evento"
          onPress={() => router.push("/createEvent")}
        />
      </View>

      {/* 🔴 Novo botão: Perfil do Usuário */}
      <View style={styles.buttonContainer}>
        <Button
          title="Perfil do Usuário"
          onPress={() => router.push("/profileScreen")}
        />
      </View>

      {/* Botão vermelho de Logout com confirmação */}
      <View style={styles.logoutContainer}>
        <Button title="Log Out" color="red" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#a5a5a5ff",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 400,
    height: 250,
    marginTop: 40,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "black",
    marginBottom: 40,
    textTransform: "uppercase",
  },
  buttonContainer: {
    marginVertical: 10,
    width: "80%",
  },
  logoutContainer: {
    marginTop: "auto",
    marginBottom: 30,
    width: "80%",
  },
});