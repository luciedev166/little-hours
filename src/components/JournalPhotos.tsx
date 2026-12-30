import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert, Image, Modal, Pressable, StyleSheet, View } from "react-native";
import { Art, Text } from "../ui";
import { addPhoto, getPhotos, removePhoto } from "../records";
import { colors } from "../theme";

const uriOf = (name: string) => new File(Paths.document, name).uri;

type Props = {
  date: string;
  source: "journal" | "nature";
  photos: ReturnType<typeof getPhotos>;
  onChange: () => void;
  onAdd?: () => void;
};

export default function JournalPhotos({ date, source, photos, onChange, onAdd }: Props) {
  const [viewing, setViewing] = useState<string | null>(null);

  async function pick() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (result.canceled) return;
    try {
      // Keep our own copy, so it stays even if the gallery one is deleted
      const source = new File(result.assets[0].uri);
      const name = `journal-${Date.now()}${source.extension || ".jpg"}`;
      await source.copy(new File(Paths.document, name));
      addPhoto(date, name, source);
      onAdd?.();
      onChange();
    } catch (error) {
      Alert.alert("Couldn’t add photo", String(error));
    }
  }

  function confirmRemove(id: number, name: string) {
    Alert.alert("Remove photo?", "It leaves both journal and nature, but stays in your gallery.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          removePhoto(id);
          const file = new File(Paths.document, name);
          if (file.exists) file.delete();
          onChange();
        },
      },
    ]);
  }

  return (
    <View style={styles.grid}>
      {photos.map((photo) => (
        <Pressable
          key={photo.id}
          onPress={() => setViewing(photo.name)}
          onLongPress={() => confirmRemove(photo.id, photo.name)}
        >
          <Image source={{ uri: uriOf(photo.name) }} style={styles.thumb} />
          {source === "journal" && photo.source === "nature" && <Art name="leaf" width={26} style={styles.badge} />}
        </Pressable>
      ))}
      <Pressable style={[styles.thumb, styles.add]} onPress={pick}>
        <Text style={styles.text}>+ Photo</Text>
      </Pressable>

      <Modal visible={viewing !== null} transparent onRequestClose={() => setViewing(null)}>
        <Pressable style={styles.viewer} onPress={() => setViewing(null)}>
          {viewing && <Image source={{ uri: uriOf(viewing) }} style={styles.full} resizeMode="contain" />}
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  thumb: { width: 88, height: 88, borderRadius: 14 },
  badge: { position: "absolute", top: 4, left: 4, backgroundColor: "#FFFFFF", borderRadius: 13 },
  add: { borderWidth: 1, borderColor: colors.accent, borderStyle: "dashed", alignItems: "center", justifyContent: "center" },
  text: { color: colors.accent },
  viewer: { flex: 1, backgroundColor: "rgba(20,30,45,0.95)", justifyContent: "center" },
  full: { width: "100%", height: "85%" },
});
