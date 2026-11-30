import { useState } from "react";
import { Pressable, Switch, TextInput, View } from "react-native";
import { Button, Card, Screen, s } from "../components/ui";
import { Text } from "../components/Text";
import { getBaseUrl } from "../services/api";
import { useGame } from "../services/game";
import { falar } from "../services/voz";
import { colors, ThemePref } from "../theme";

const TEMAS: { id: ThemePref; label: string }[] = [{ id: "system", label: "Automático" }, { id: "light", label: "Claro" }, { id: "dark", label: "Escuro" }, { id: "contrast", label: "Alto contraste" }];
const TAMANHOS = [{ v: 1, label: "Normal" }, { v: 1.15, label: "Grande" }, { v: 1.3, label: "Muito grande" }];
const VELOCIDADES = [{ v: 0.8, label: "Lenta" }, { v: 1, label: "Normal" }, { v: 1.2, label: "Rápida" }];

function Opcoes<T extends number | string>({ itens, valor, onChange, rotulo }: { itens: { id?: T; v?: T; label: string }[]; valor: T; onChange: (v: T) => void; rotulo: string }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={rotulo} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {itens.map(o => {
        const id = (o.id ?? o.v) as T, on = valor === id;
        return (
          <Pressable key={String(id)} onPress={() => onChange(id)} accessibilityRole="radio" accessibilityLabel={o.label} accessibilityState={{ selected: on }}
            style={{ flexGrow: 1, minWidth: "30%", minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, borderRadius: 12, borderWidth: 2, borderBottomWidth: 4, borderColor: on ? colors.selBorder : colors.inputBorder, backgroundColor: on ? colors.selBg : colors.surface }}>
            <Text style={{ fontWeight: on ? "800" : "600", color: colors.ink, textAlign: "center" }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
function Chave({ rotulo, valor, onChange, dica }: { rotulo: string; valor: boolean; onChange: (v: boolean) => void; dica?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingTop: 14, minHeight: 52 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.ink }}>{rotulo}</Text>
        {dica ? <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>{dica}</Text> : null}
      </View>
      <Switch value={valor} onValueChange={onChange} accessibilityLabel={rotulo} trackColor={{ true: colors.bar, false: colors.inputBorder }} thumbColor={valor ? colors.lime : colors.surface} />
    </View>
  );
}

// Configurações: aparência, leitor e acessibilidade, sons, nome do robô e ajuda.
export function SettingsScreen({ themePref, onTheme, onOpenAvatar }: { themePref: ThemePref; onTheme: (v: ThemePref) => void; onOpenAvatar: () => void }) {
  const game = useGame();
  const [nome, setNome] = useState(game.robotName);
  return (
    <Screen>
      <Card>
        <Text accessibilityRole="header" style={s.h2}>Aparência</Text>
        <Text style={[s.muted, { marginTop: 4, marginBottom: 12 }]}>Alto contraste usa fundo preto e destaque amarelo, ótimo para baixa visão.</Text>
        <Opcoes itens={TEMAS.map(t => ({ id: t.id, label: t.label }))} valor={themePref} onChange={onTheme} rotulo="Tema do aplicativo" />
        <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 18, marginBottom: 8 }}>Tamanho do texto</Text>
        <Opcoes itens={TAMANHOS} valor={game.textScale} onChange={game.setTextScale} rotulo="Tamanho do texto" />
        <Text style={{ color: colors.body, marginTop: 12, lineHeight: 22 }}>Exemplo: assim fica o texto das lições.</Text>
      </Card>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Leitor em voz alta</Text>
        <Text style={[s.muted, { marginTop: 4 }]}>Para quem tem dificuldade para ler a tela. Com o leitor automático, as lições, as perguntas e as explicações são lidas sozinhas.</Text>
        <Chave rotulo="Leitor automático" dica="Lê teoria, perguntas e respostas" valor={game.autoRead} onChange={game.setAutoRead} />
        <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 16, marginBottom: 8 }}>Velocidade da voz</Text>
        <Opcoes itens={VELOCIDADES} valor={game.speechRate} onChange={game.setSpeechRate} rotulo="Velocidade da voz" />
        <Button title="Testar a voz" icone="falante" kind="outline" onPress={() => falar("Olá! Este é o leitor em voz alta do StudyGo. Se você está me ouvindo bem, está tudo certo.")} style={{ marginTop: 14 }} />
        <Chave rotulo="Reduzir animações" dica="Menos movimento na tela (além da opção do celular)" valor={game.reduceMotion} onChange={game.setReduceMotion} />
      </Card>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Sons e vibração</Text>
        <Chave rotulo="Vibração ao tocar e nas respostas" valor={game.haptics} onChange={game.setHaptics} />
        <Chave rotulo="Sons nas lições" valor={game.sound} onChange={game.setSound} />
      </Card>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Personalizar</Text>
        <Text style={{ color: colors.ink, marginTop: 12, marginBottom: 6 }}>Nome do seu robô</Text>
        <TextInput value={nome} onChangeText={setNome} onEndEditing={() => game.setRobotName(nome.trim() || "Bit")} onBlur={() => game.setRobotName(nome.trim() || "Bit")} maxLength={14} accessibilityLabel="Nome do robô"
          style={{ height: 52, borderWidth: 2, borderColor: colors.inputBorder, borderRadius: 12, paddingHorizontal: 14, fontSize: 16, color: colors.ink, backgroundColor: colors.surface }} placeholderTextColor={colors.muted} />
        <Button title="Personalizar meu avatar" icone="paleta" kind="lime" onPress={onOpenAvatar} style={{ marginTop: 14 }} />
      </Card>

      <Card>
        <Text accessibilityRole="header" style={s.h2}>Ajuda</Text>
        <Button title="Ver a apresentação do robô de novo" kind="outline" onPress={() => game.setOnboarded(false)} style={{ marginTop: 12 }} />
        <Text style={{ textAlign: "center", color: colors.faint, fontSize: 12, marginTop: 16 }}>Servidor: {getBaseUrl()}</Text>
      </Card>
    </Screen>
  );
}
