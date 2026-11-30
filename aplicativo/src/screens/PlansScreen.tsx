import { useState } from "react";
import { Linking, View } from "react-native";
import { api } from "../services/api";
import { colors } from "../theme";
import { DashboardView, PaymentView, UserView } from "../types";
import { Icone } from "../components/Icones";
import { Button, Card, ErrorBox, Eyebrow, Loading, Screen, s, useLoad } from "../components/ui";
import { Text } from "../components/Text";

const free = ["Lógica de programação completa (12 lições)", "Programação orientada a objetos e Processo de software", "Missões, conquistas, recompensa diária e avatar", "5 vidas que se recuperam sozinhas"];
const premium = ["Tudo do plano gratuito", "Módulos de SQL na prática, Web dinâmica e Qualidade e equipe", "Vidas ilimitadas nas lições", "Itens exclusivos do avatar (moicano, olhos de estrela, roupa de herói)", "30 dias de acesso, sem cobrança recorrente"];

export function PlansScreen({ onUser }: { onUser: (u: UserView) => void }) {
  const { data, error, loading, reload } = useLoad(async () => {
    const dash = await api<DashboardView>("/api/me");
    onUser(dash.user);
    return dash;
  });
  const [payment, setPayment] = useState<PaymentView | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fail, setFail] = useState("");

  async function buy() {
    setBusy(true); setFail(""); setMessage("");
    try {
      const result = await api<{ payment: PaymentView; checkoutUrl: string }>("/api/checkout", {});
      setPayment(result.payment);
      await Linking.openURL(result.checkoutUrl);
      setMessage("Conclua o pagamento no navegador e volte ao app. Depois toque em “Verificar pagamento”.");
    } catch (e) { setFail(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setBusy(false); }
  }

  async function verify() {
    if (!payment) return;
    setBusy(true); setFail("");
    try {
      const result = await api<{ payment: PaymentView }>(`/api/payments/${payment.id}`);
      setPayment(result.payment);
      await reload();
      setMessage(result.payment.status === "approved" ? "Pagamento aprovado! O Premium já está liberado." : result.payment.status === "pending" ? "Pagamento ainda pendente." : `Pagamento ${result.payment.status}.`);
    } catch (e) { setFail(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setBusy(false); }
  }

  if (loading) return <Loading />;
  if (error || !data) return <Screen><ErrorBox message={error || "Não foi possível carregar."} onRetry={reload} /></Screen>;
  const { user, paymentMode } = data;

  return (
    <Screen onRefresh={reload}>
      <Eyebrow>Planos</Eyebrow>
      <Text accessibilityRole="header" style={[s.h1, { marginTop: 6, marginBottom: 6 }]}>Escolha como estudar</Text>
      <Text style={[s.muted, { marginBottom: 18 }]}>Compra avulsa de 30 dias de acesso Premium, sem cobrança recorrente.</Text>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Gratuito</Text>
        <Text style={{ fontSize: 30, fontWeight: "800", color: colors.ink, marginVertical: 8 }}>R$ 0</Text>
        {free.map(item => <View key={item} style={{ flexDirection: "row", gap: 8, marginTop: 8, alignItems: "flex-start" }}><View style={{ marginTop: 1 }}><Icone nome="check" cor={colors.success} tam={18} /></View><Text style={{ flex: 1, color: colors.ink, lineHeight: 20 }}>{item}</Text></View>)}
      </Card>

      <View style={{ backgroundColor: colors.navy, borderRadius: 16, padding: 18, marginBottom: 14 }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: colors.white }}>Premium</Text>
        <Text style={{ fontSize: 30, fontWeight: "800", color: colors.white, marginVertical: 8 }}>R$ 19,90 <Text style={{ fontSize: 12, fontWeight: "400", color: "#aeb9d1" }}>/ 30 dias</Text></Text>
        {premium.map(item => <View key={item} style={{ flexDirection: "row", gap: 8, marginTop: 8, alignItems: "flex-start" }}><View style={{ marginTop: 1 }}><Icone nome="check" cor={colors.lime} tam={18} /></View><Text style={{ flex: 1, color: "#dfe6f7", lineHeight: 20 }}>{item}</Text></View>)}
        <View style={{ marginTop: 18 }}>
          {user.isPremium ? (
            <Text style={{ color: colors.lime, fontWeight: "700" }}>Premium ativo até {new Date(user.premiumUntil ?? "").toLocaleDateString("pt-BR")}</Text>
          ) : paymentMode === "unavailable" ? (
            <Text style={{ color: "#f4c7c0" }}>Pagamentos indisponíveis no servidor no momento.</Text>
          ) : (
            <>
              <Button title={user.isPremium ? "Comprar mais 30 dias" : "Liberar Premium por 30 dias"} kind="lime" onPress={buy} busy={busy && !payment} disabled={busy} />
              {paymentMode === "demo" && <Text style={{ color: "#aeb9d1", fontSize: 12, marginTop: 10 }}>Modo demonstração: nenhum dinheiro é cobrado.</Text>}
            </>
          )}
        </View>
      </View>

      {payment && !user.isPremium && <Button title="Verificar pagamento" kind="outline" onPress={verify} busy={busy} />}
      {message ? <View style={{ backgroundColor: colors.notice, padding: 14, borderRadius: 10, marginTop: 12 }}><Text style={{ color: colors.ink, lineHeight: 20 }}>{message}</Text></View> : null}
      {fail ? <ErrorBox message={fail} /> : null}
    </Screen>
  );
}
