import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Avatar, AvatarDesenho } from "../components/Avatar";
import { Icone, NomeIcone } from "../components/Icones";
import { Button, Card, s } from "../components/ui";
import { Text } from "../components/Text";
import { AVATAR_PADRAO, AvatarConfig, CampoEstilo, chaveItem, CORES_CABELO, CORES_OLHOS, CORES_ROUPA, FUNDOS, OPCOES, PELES } from "../services/avatar";
import { feedback } from "../services/feedback";
import { useGame } from "../services/game";
import { colors } from "../theme";

const ABAS: { id: string; nome: string; icone: NomeIcone }[] = [
  { id: "pele", nome: "Pele", icone: "pele" }, { id: "cabelo", nome: "Cabelo", icone: "cabelo" }, { id: "olhos", nome: "Olhos", icone: "olhos" },
  { id: "sobrancelha", nome: "Sobrancelha", icone: "sobrancelha" }, { id: "boca", nome: "Boca", icone: "boca" }, { id: "oculos", nome: "Óculos", icone: "oculos" },
  { id: "roupa", nome: "Roupa", icone: "roupa" }, { id: "fundo", nome: "Fundo", icone: "fundo" }, { id: "foto", nome: "Foto", icone: "foto" },
];
const CORES: Record<string, { lista: string[]; campo: keyof AvatarConfig; titulo: string }> = {
  pele: { lista: PELES, campo: "pele", titulo: "Tom de pele" }, cabelo: { lista: CORES_CABELO, campo: "corCabelo", titulo: "Cor do cabelo" },
  olhos: { lista: CORES_OLHOS, campo: "corOlhos", titulo: "Cor dos olhos" }, roupa: { lista: CORES_ROUPA, campo: "corRoupa", titulo: "Cor da roupa" }, fundo: { lista: FUNDOS, campo: "fundo", titulo: "Cor do fundo" },
};

// Botão pequeno com ícone desenhado (sem emoji).
function BotaoIcone({ icone, texto, onPress }: { icone: NomeIcone; texto: string; onPress: () => void }) {
  return (
    <Pressable onPress={() => { feedback.tap(); onPress(); }} accessibilityRole="button" accessibilityLabel={texto}
      style={({ pressed }) => ({ flex: 1, minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, borderWidth: 2, borderBottomWidth: pressed ? 2 : 5, marginTop: pressed ? 3 : 0, borderColor: colors.inputBorder, backgroundColor: colors.surface })}>
      <Icone nome={icone} cor={colors.strong} tam={20} />
      <Text style={{ fontWeight: "800", color: colors.ink }}>{texto}</Text>
    </Pressable>
  );
}

// Editor do avatar cartoon (ou foto): tudo é aplicado na hora e fica guardado no celular.
export function AvatarScreen({ premium }: { premium: boolean }) {
  const game = useGame();
  const [aba, setAba] = useState("pele");
  const [carregando, setCarregando] = useState(false);

  const tem = (campo: CampoEstilo, id: string) => {
    const o = OPCOES[campo].find(x => x.id === id);
    return (!!o && o.preco === 0) || game.itens.includes(chaveItem(campo, id));
  };
  const escolher = (campo: CampoEstilo, id: string) => {
    const o = OPCOES[campo].find(x => x.id === id)!;
    if (tem(campo, id)) { feedback.select(); game.setAvatar({ [campo]: id } as Partial<AvatarConfig>); return; }
    if (o.premium && !premium) { feedback.error(); Alert.alert("Exclusivo Premium", `${o.nome} é um item exclusivo para quem tem o plano Premium.`); return; }
    Alert.alert(`Comprar ${o.nome}?`, `Custa ${o.preco} gemas. Você tem ${game.gems}.`, [
      { text: "Agora não", style: "cancel" },
      { text: "Comprar", onPress: () => {
        if (game.buyItem(chaveItem(campo, id), o.preco)) { feedback.success(); game.setAvatar({ [campo]: id } as Partial<AvatarConfig>); }
        else { feedback.error(); Alert.alert("Gemas insuficientes", `Faltam ${o.preco - game.gems} gemas. Ganhe gemas em lições, missões e na recompensa diária.`); }
      } },
    ]);
  };

  async function foto(origem: "galeria" | "camera") {
    setCarregando(true);
    try {
      const opcoes = { mediaTypes: ["images"] as ImagePicker.MediaType[], allowsEditing: true, aspect: [1, 1] as [number, number], quality: 0.25, base64: true };
      let r;
      if (origem === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { Alert.alert("Sem permissão", "Permita o uso da câmera nas configurações do celular."); return; }
        r = await ImagePicker.launchCameraAsync(opcoes);
      } else r = await ImagePicker.launchImageLibraryAsync(opcoes);
      const base64 = !r.canceled ? r.assets?.[0]?.base64 : null;
      if (!base64) return;
      const uri = `data:image/jpeg;base64,${base64}`;
      if (uri.length > 1_500_000) { Alert.alert("Foto muito grande", "Escolha outra foto ou recorte uma área menor."); return; }
      game.setFoto(uri); feedback.success();
    } catch { Alert.alert("Não foi possível abrir a foto", "Tente de novo ou use o boneco cartoon."); }
    finally { setCarregando(false); }
  }

  const sorteio = () => {
    const sort = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
    const livres = (c: CampoEstilo) => OPCOES[c].filter(o => tem(c, o.id)).map(o => o.id);
    game.setAvatar({
      pele: Math.floor(Math.random() * PELES.length), corCabelo: Math.floor(Math.random() * CORES_CABELO.length), corOlhos: Math.floor(Math.random() * CORES_OLHOS.length),
      corRoupa: Math.floor(Math.random() * CORES_ROUPA.length), fundo: Math.floor(Math.random() * FUNDOS.length),
      cabelo: sort(livres("cabelo")), olhos: sort(livres("olhos")), boca: sort(livres("boca")), roupa: sort(livres("roupa")), oculos: sort(livres("oculos")), sobrancelha: sort(livres("sobrancelha")),
    });
  };

  const cor = CORES[aba];
  const estilos = aba in OPCOES ? OPCOES[aba as CampoEstilo] : null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
      {/* Palco com o boneco em tamanho grande */}
      <View style={{ alignItems: "center", paddingVertical: 20, marginBottom: 14, borderRadius: 28, borderWidth: 2, borderBottomWidth: 6, borderColor: colors.line, backgroundColor: colors.tint }}>
        <View style={{ padding: 6, borderRadius: 120, borderWidth: 4, borderColor: colors.selBorder, backgroundColor: colors.surface }}>
          <Avatar size={176} modo="completo" forcarDesenho={aba !== "foto" ? true : undefined} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 }} accessible accessibilityLabel={`Você tem ${game.gems} gemas`}>
          <Icone nome="gema" cor={colors.olive} tam={18} />
          <Text style={{ fontWeight: "800", color: colors.ink }}>{game.gems} gemas</Text>
        </View>
        <Text style={{ color: colors.muted, marginTop: 4, fontSize: 13 }}>No perfil aparece só o rosto.</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        <BotaoIcone icone="dado" texto="Surpresa" onPress={sorteio} />
        <BotaoIcone icone="desfazer" texto="Padrão" onPress={() => game.setAvatar(AVATAR_PADRAO)} />
      </View>

      {/* Categorias */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
        {ABAS.map(a => {
          const on = a.id === aba;
          return (
            <Pressable key={a.id} onPress={() => { feedback.tap(); setAba(a.id); }} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={a.nome}
              style={{ width: 82, minHeight: 74, alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 18, borderWidth: 2, borderBottomWidth: on ? 5 : 3, borderColor: on ? colors.selBorder : colors.inputBorder, backgroundColor: on ? colors.selBg : colors.surface }}>
              <Icone nome={a.icone} cor={on ? colors.olive : colors.muted} tam={28} espessura={on ? 2.4 : 2} />
              <Text style={{ fontSize: 12, fontWeight: on ? "800" : "600", color: on ? colors.ink : colors.muted }}>{a.nome}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {aba === "foto" ? (
        <Card>
          <Text style={s.h2} accessibilityRole="header">Usar uma foto</Text>
          <Text style={[s.muted, { marginTop: 4, marginBottom: 14 }]}>A foto fica só neste celular e não é enviada para o servidor.</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <BotaoIcone icone="foto" texto={carregando ? "Abrindo…" : "Tirar foto"} onPress={() => foto("camera")} />
            <BotaoIcone icone="galeria" texto="Galeria" onPress={() => foto("galeria")} />
          </View>
          {game.foto && (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, minHeight: 48 }}>
                <Text style={{ color: colors.ink, flex: 1 }}>Mostrar a foto no perfil</Text>
                <Switch value={game.usarFoto} onValueChange={game.setUsarFoto} accessibilityLabel="Mostrar a foto no perfil" trackColor={{ true: colors.bar, false: colors.inputBorder }} thumbColor={game.usarFoto ? colors.lime : colors.surface} />
              </View>
              <View style={{ flexDirection: "row", marginTop: 8 }}><BotaoIcone icone="lixeira" texto="Remover foto" onPress={() => game.setFoto(null)} /></View>
            </>
          )}
        </Card>
      ) : (
        <>
          {cor && (
            <Card>
              <Text accessibilityRole="header" style={[s.h2, { marginBottom: 12 }]}>{cor.titulo}</Text>
              <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                {cor.lista.map((c, i) => {
                  const on = game.avatar[cor.campo] === i;
                  return (
                    <Pressable key={c} onPress={() => { feedback.select(); game.setAvatar({ [cor.campo]: i } as Partial<AvatarConfig>); }} accessibilityRole="radio" accessibilityLabel={`${cor.titulo} ${i + 1}`} accessibilityState={{ selected: on }}
                      style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: c, borderWidth: on ? 4 : 2, borderColor: on ? colors.selBorder : colors.inputBorder, alignItems: "center", justifyContent: "center" }}>
                      {on && <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.85)", alignItems: "center", justifyContent: "center" }}><Icone nome="check" cor="#111827" tam={16} /></View>}
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          )}
          {estilos && (
            <Card>
              <Text accessibilityRole="header" style={[s.h2, { marginBottom: 12 }]}>Estilo</Text>
              <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {estilos.map(o => {
                  const campo = aba as CampoEstilo;
                  const on = game.avatar[campo] === o.id, ok = tem(campo, o.id), exclusivo = !!o.premium && !premium && !ok;
                  const corInfo = on ? colors.olive : colors.muted;
                  return (
                    <Pressable key={o.id} onPress={() => escolher(campo, o.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                      accessibilityLabel={`${o.nome}${ok ? (on ? ", em uso" : "") : exclusivo ? ", exclusivo Premium" : `, custa ${o.preco} gemas`}`}
                      style={{ width: "31%", flexGrow: 1, alignItems: "center", padding: 8, borderRadius: 18, borderWidth: 2, borderBottomWidth: 5, borderColor: on ? colors.selBorder : colors.inputBorder, backgroundColor: on ? colors.selBg : colors.surface }}>
                      <AvatarDesenho config={{ ...game.avatar, [campo]: o.id } as AvatarConfig} size={68} />
                      <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 6, fontSize: 13, textAlign: "center" }}>{o.nome}</Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4, minHeight: 18 }}>
                        {ok ? <><Icone nome={on ? "check" : "estrela"} cor={corInfo} tam={14} /><Text style={{ fontSize: 12, color: corInfo, fontWeight: "700" }}>{on ? "Em uso" : "Seu"}</Text></>
                          : exclusivo ? <><Icone nome="estrela" cor={colors.purple} tam={14} /><Text style={{ fontSize: 12, color: colors.purple, fontWeight: "700" }}>Premium</Text></>
                          : <><Icone nome="cadeado" cor={colors.muted} tam={14} /><Icone nome="gema" cor={colors.muted} tam={14} /><Text style={{ fontSize: 12, color: colors.muted, fontWeight: "700" }}>{o.preco}</Text></>}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          )}
        </>
      )}
    </ScrollView>
  );
}
