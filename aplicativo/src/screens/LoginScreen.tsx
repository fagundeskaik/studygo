import { useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { api, getBaseUrl, setBaseUrl, setToken } from "../services/api";
import { colors } from "../theme";
import { Button, ErrorBox, s } from "../components/ui";
import { Mascote } from "../components/Mascote";
import { UserView } from "../types";
import { Text } from "../components/Text";

type AuthResult = { user: UserView; token: string };
const input = () => ({ height: 50, borderWidth: 1, borderColor: colors.inputBorder, backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 14, fontSize: 15, color: colors.ink });

export function LoginScreen({ onLogged }: { onLogged: (user: UserView) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [server, setServer] = useState(getBaseUrl());
  const [showServer, setShowServer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setBusy(true); setError("");
    try {
      await setBaseUrl(server);
      const result = mode === "login"
        ? await api<AuthResult>("/api/auth/login", { email, password })
        : await api<AuthResult>("/api/auth/register", { name, email, password });
      await setToken(result.token);
      onLogged(result.user);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally { setBusy(false); }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.cream }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 56, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 32 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center", marginRight: 10 }}>
            <Text style={{ color: colors.lime, fontWeight: "800", fontSize: 18 }}>S</Text>
          </View>
          <Text style={{ fontSize: 28, fontWeight: "800", color: colors.olive, letterSpacing: -1.5 }}>Study<Text style={{ color: "#95b242" }}>Go</Text></Text>
        </View>
        <View style={{ alignItems: "center", marginBottom: 12 }}><Mascote estado="feliz" size={130} /></View>
        <Text accessibilityRole="header" style={s.h1}>{mode === "login" ? "Que bom te ver de novo" : "Crie sua conta"}</Text>
        <Text style={[s.muted, { marginTop: 8, marginBottom: 24 }]}>{mode === "login" ? "Entre para continuar sua jornada de estudos." : "Comece a aprender em poucos minutos por dia."}</Text>

        <View style={{ gap: 14 }}>
          {mode === "register" && <TextInput style={input()} placeholder="Seu nome" value={name} onChangeText={setName} autoCapitalize="words" />}
          <TextInput style={input()} placeholder="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoCorrect={false} />
          <TextInput style={input()} placeholder="Senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
        </View>
        {error ? <ErrorBox message={error} /> : null}
        <Button title={mode === "login" ? "Entrar" : "Criar conta"} onPress={submit} busy={busy} disabled={!email || !password || (mode === "register" && !name)} style={{ marginTop: 18 }} />

        <Pressable onPress={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} style={{ marginTop: 22, alignSelf: "center" }}>
          <Text style={{ color: colors.strong, fontWeight: "600" }}>{mode === "login" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entrar"}</Text>
        </Pressable>
        {mode === "login" && (
          <Pressable onPress={() => Linking.openURL(`${server.replace(/\/+$/, "")}/recuperar`)} style={{ marginTop: 14, alignSelf: "center" }}>
            <Text style={{ color: colors.muted, fontSize: 12, textDecorationLine: "underline" }}>Esqueci minha senha</Text>
          </Pressable>
        )}

        <View style={{ marginTop: 36 }}>
          <Pressable onPress={() => setShowServer(!showServer)}><Text style={{ color: colors.muted, fontSize: 12, textAlign: "center" }}>{showServer ? "Ocultar" : "Configurar"} servidor</Text></Pressable>
          {showServer && (
            <View style={{ marginTop: 12 }}>
              <Text style={[s.muted, { fontSize: 12, marginBottom: 6 }]}>Endereço do servidor StudyGo (ex.: http://192.168.0.10:3000)</Text>
              <TextInput style={input()} value={server} onChangeText={setServer} autoCapitalize="none" autoCorrect={false} keyboardType="url" />
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
