import Screen from "@/components/Screen";
import { Colors, FontSizes, Spacing } from "@/constants/theme";
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

type SectionProps = {
  title: string;
  children: React.ReactNode;
};

const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? "light"];
  const styles = React.useMemo(() => createStyles(theme), [theme]);

  const Section = ({ title, children }: SectionProps) => {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {children}
      </View>
    );
  };

  const Bullet = ({ children }: { children: React.ReactNode }) => {
    return (
      <View style={styles.bulletRow}>
        <Text style={styles.bullet}>•</Text>
        <Text style={styles.bulletText}>{children}</Text>
      </View>
    );
  };


export default function TipsScreen() {
  return (
    <Screen title="Tipps & Materialien">
      <ScrollView contentContainerStyle={styles.content}>
        {/* Allgemeine Tipps */}
        <Section title="Allgemeine Tipps">
          <Bullet>Zieh dich lieber in Schichten (Zwiebellook) an statt nur einem dicken Teil.</Bullet>
          <Bullet>Atmungsaktive Materialien sind fast immer angenehmer als reine Kunstfaser.</Bullet>
          <Bullet>Hände, Füße, Kopf warm halten bringt oft mehr als nur eine dickere Jacke.</Bullet>
          <Bullet>Bei Wind und Regen ist eine wind- oder wasserdichte Außenschicht wichtiger als ein extrem dicker Pulli.</Bullet>
        </Section>

        {/* Materialien kurz erklärt */}
        <Section title="Materialien – kurz erklärt">
          <Bullet>
            <Text style={styles.highlight}>Baumwolle:</Text> bequem, günstig, gut für Alltag. Nimmt aber viel Feuchtigkeit auf und trocknet langsam – bei Regen/Wind schnell kalt.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Merinowolle:</Text> sehr gute Wärme bei wenig Gewicht, stinkt kaum, super als Baselayer. Teurer, aber top.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Wolle allgemein:</Text> wärmt auch wenn leicht feucht, ideal für Pullis im Herbst/Winter.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Fleece:</Text> leicht, warm, trocknet schnell. Perfekte mittlere Schicht, aber nicht winddicht.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Softshell:</Text> windabweisend, oft wasserabweisend, sehr gut für windige Tage ohne Dauerregen.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Daune:</Text> extrem warm bei wenig Gewicht, ideal bei trockener Kälte. Nicht gut bei Nässe, braucht Außenschutz.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Synthetik (Polyester, Nylon):</Text> robust, trocknet schnell, oft in Sportkleidung. Gut für Baselayer beim Sport.
          </Bullet>
          <Bullet>
            <Text style={styles.highlight}>Leinen:</Text> sehr luftig & kühlend, perfekt für heiße Sommertage (25°C+), knittert aber schnell.
          </Bullet>
        </Section>

        {/* Temperaturbereiche */}
        <Section title="Empfohlene Materialien nach Temperatur">
          <Text style={styles.subTitle}>Unter 0°C</Text>
          <Bullet>Baselayer: Merinowolle oder funktionelle Kunstfaser (langärmelig, lange Unterhose).</Bullet>
          <Bullet>Mitte: dicker Wollpullover oder Fleece.</Bullet>
          <Bullet>Außen: winddichte & möglichst wasserdichte Jacke (Hardshell oder dicke Winterjacke).</Bullet>
          <Bullet>Extras: Mütze, Schal, Handschuhe, warme Socken (z. B. Wollmix).</Bullet>

          <Text style={styles.subTitle}>0–8°C</Text>
          <Bullet>Baselayer: langärmliges Shirt aus Baumwolle oder Funktionsmaterial.</Bullet>
          <Bullet>Mitte: Pulli/Hoodie (Baumwolle) oder leichter Fleece.</Bullet>
          <Bullet>Außen: Übergangsjacke, Softshell oder leichtere Winterjacke.</Bullet>

          <Text style={styles.subTitle}>8–15°C</Text>
          <Bullet>Oben: T-Shirt + leichte Jacke / Hoodie.</Bullet>
          <Bullet>Unten: lange Hose (Jeans, Chino).</Bullet>
          <Bullet>Bei Wind/Regen: Softshell oder Regenjacke über dem Pulli.</Bullet>

          <Text style={styles.subTitle}>15–22°C</Text>
          <Bullet>Oben: T-Shirt, dünnes Langarmshirt, ggf. offene leichte Jacke.</Bullet>
          <Bullet>Unten: Jeans, Stoffhose oder leichte Chino.</Bullet>
          <Bullet>Abends kann ein dünner Pulli oder Cardigan angenehm sein.</Bullet>

          <Text style={styles.subTitle}>Über 22°C</Text>
          <Bullet>Oben: T-Shirt, Top, Leinenhemd, lockere Baumwolle.</Bullet>
          <Bullet>Unten: kurze Hose, luftige Stoffhose, Leinen.</Bullet>
          <Bullet>Material: möglichst leicht, luftig, hell (reflektiert Sonne besser).</Bullet>
        </Section>

        {/* Wind & Regen */}
        <Section title="Wind & Regen – worauf achten?">
          <Bullet>Wind kann sich wie –2 bis –5°C kälter anfühlen. Bei viel Wind lieber eine winddichte Schicht tragen.</Bullet>
          <Bullet>Bei Regen ist eine wasserdichte/regenfeste Außenschicht wichtiger als extrem dicke Unterlagen.</Bullet>
          <Bullet>Kombiniere: Baselayer (atmungsaktiv) + mittlere Schicht (Fleece/Wolle) + Regenjacke.</Bullet>
          <Bullet>Baumwolle als äußere Schicht bei Regen eher vermeiden – sie saugt sich voll und wird kalt.</Bullet>
        </Section>

        {/* Gebraucht kaufen */}
        <Section title="Warum Second-Hand / gebraucht kaufen sinnvoll ist">
          <Bullet>Günstiger: Qualitätsteile (z. B. Markenjacken, Merino, Daune) sind gebraucht deutlich billiger.</Bullet>
          <Bullet>Nachhaltiger: Du nutzt Kleidung länger, statt immer neu zu produzieren.</Bullet>
          <Bullet>Viele Materialien (Wolle, Daune, Fleece) halten sehr lange, wenn sie gut gepflegt werden.</Bullet>
          <Bullet>Tipp: Achte auf Zustand von Reißverschlüssen, Nähten und Beschichtungen (bei Regenjacken).</Bullet>
        </Section>

        {/* Pflege-Tipps */}
        <Section title="Pflege-Tipps, damit deine Sachen länger halten">
          <Bullet>Etikett lesen: viele Funktionsmaterialien brauchen schonende Wäsche (30°C, kein/kaum Weichspüler).</Bullet>
          <Bullet>Wolle und Merino oft nur auslüften statt nach jedem Tragen waschen.</Bullet>
          <Bullet>Regenjacken ab und zu imprägnieren, damit sie wieder besser abperlen.</Bullet>
          <Bullet>Lieber an der Luft trocknen statt im Trockner (außer Daune, dort mit Tennisbällen gegen Verklumpen).</Bullet>
        </Section>

        <View style={{ height: 32 }} />
      </ScrollView>
    </Screen>
  );
}

const createStyles = (theme: (typeof Colors)["light"]) =>
  StyleSheet.create({
    content: {
      paddingBottom: Spacing.l,
      gap: Spacing.m,
    },
    section: {
      padding: Spacing.m,
      borderRadius: 10,
      backgroundColor: "#CCC",
      borderWidth: 1,
      borderColor: theme.accent,
    },
    sectionTitle: {
      fontSize: FontSizes.normal + 2,
      fontWeight: "700",
      color: theme.text,
      marginBottom: Spacing.s,
    },
    subTitle: {
      fontSize: FontSizes.normal,
      fontWeight: "600",
      color: theme.text,
      marginTop: Spacing.s,
      marginBottom: 2,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: 4,
    },
    bullet: {
      color: theme.text,
      marginRight: 6,
      lineHeight: 18,
    },
    bulletText: {
      flex: 1,
      color: theme.text,
      fontSize: FontSizes.normal,
      lineHeight: 18,
    },
    highlight: {
      fontWeight: "700",
    },
  });