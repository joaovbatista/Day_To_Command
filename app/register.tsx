import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useState } from "react";
import {
  Button,
  Image,
  ImageBackground,
  Text,
  TextInput,
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { auth, db } from "../firebaseConfig";
import React from "react";

export default function RegisterScreen() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const router = useRouter();

  const handleRegister = async () => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const user = cred.user;

      if (!user?.uid) {
        throw new Error("Usuário criado, mas UID ausente.");
      }

      await setDoc(doc(db, "users", user.uid), {
        name: name,
        username: username,
        email: email,
        createdAt: new Date(),
      });

      alert("Cadastro realizado com sucesso!");
      router.replace("/"); // volta para a tela de login
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/command_tower.jpg")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Sessão da imagem no topo */}
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/images/main-logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* Bloco de registro */}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>REGISTRO</Text>

            <Text style={styles.label}>Nome</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
            />

            <Text style={styles.label}>Nome de Usuário</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              autoCapitalize="none"
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.label}>Senha</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />

            <Button title="Cadastrar" onPress={handleRegister} />
            <View style={{ marginTop: 10 }}>
              <Button title="Voltar para Login" onPress={() => router.back()} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, // 👈 garante que o ScrollView ocupe toda a tela
    padding: 20,
    justifyContent: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 10,
  },
  logo: {
    width: 200,
    height: 250,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    color: "white",
    textAlign: "center",
    textTransform: "uppercase",
    fontWeight: "bold",
  },
  label: {
    color: "white",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    marginBottom: 15,
    padding: 8,
    backgroundColor: "#fff",
    color: "#000",
    borderRadius: 5,
  },
});