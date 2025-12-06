import { useRouter } from "expo-router";
import { onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { Button, Image, ImageBackground, Text, TextInput, View, StyleSheet } from "react-native";
import { auth } from "../firebaseConfig"; // ajuste o caminho se necessário

export default function LoginScreen() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push("/mainScreen"); // já logado → vai para principal
      }
    });
    return unsub;
  }, []);

  const handleLogin = async () => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (cred.user) {
        router.replace("/mainScreen"); // redireciona direto sem alerta
      }
    } catch (error: any) {
      console.error(error);
      alert("Erro ao fazer login: " + error.message);
    }
  };

  return (
  <ImageBackground
    source={require("../assets/images/command_tower.jpg")}
    style={{ flex: 1 }}
    resizeMode="cover"
  >
    <View style={styles.container}>
      {/* Logo no topo */}
      <View style={styles.logoContainer}>
        <Image
          source={require("../assets/images/main-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Bloco de login fixo no centro */}
      <View style={styles.loginContainer}>
        <Text style={styles.title}>LOGIN</Text>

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

        <Button title="Entrar" onPress={handleLogin} />

        <View style={{ marginTop: 10 }}>
          <Button
            title="Não tem conta? Registre-se"
            onPress={() => router.push("/register")}
          />
        </View>
      </View>
    </View>
  </ImageBackground>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 10, // controla a distância da logo em relação ao topo
  },
  logo: {
    width: 200,
    height: 250,
  },
  loginContainer: {
    flex: 1,
    // justifyContent: "center", // mantém login centralizado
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