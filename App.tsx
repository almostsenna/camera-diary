import { useEffect, useState } from "react";

import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Linking,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    SafeAreaProvider,
    SafeAreaView,
} from "react-native-safe-area-context";

import { Image } from "expo-image";
import * as Picker from "expo-image-picker";

import {
    addEntry,
    deleteEntry,
    loadEntries,
    type Entry,
} from "./diary";

import { styles } from "./styles";

function size(bytes?: number) {
    if (!bytes) {
        return "невідомо";
    }

    return bytes < 1048576
        ? Math.ceil(bytes / 1024) + " КБ"
        : (bytes / 1048576).toFixed(2) + " МБ";
}

async function cameraAllowed() {
    const permission = await Picker.requestCameraPermissionsAsync();

    if (permission.granted) {
        return true;
    }

    if (permission.canAskAgain) {
        Alert.alert(
            "Доступ відхилено",
            "Можна вибрати фото з галереї або пізніше дозволити доступ до камери."
        );
    } else {
        Alert.alert(
            "Немає доступу до камери",
            "Дозволь доступ до камери в налаштуваннях застосунку.",
            [
                {
                    text: "Скасувати",
                    style: "cancel",
                },
                {
                    text: "Відкрити налаштування",
                    onPress: () => {
                        Linking.openSettings().catch(() =>
                            Alert.alert("Відкрий налаштування вручну")
                        );
                    },
                },
            ]
        );
    }

    return false;
}

export default function App() {
    const [entries, setEntries] = useState<Entry[]>([]);

    const [photo, setPhoto] =
        useState<Picker.ImagePickerAsset | null>(null);

    const [caption, setCaption] = useState("");

    const [busy, setBusy] = useState(true);

    const [failed, setFailed] = useState(false);

    async function load() {
        setBusy(true);
        setFailed(false);

        try {
            const data = await loadEntries();

            setEntries(data);
        }
        catch {
            setFailed(true);
        }
        finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        void load();
    }, []);

    async function pick(camera: boolean) {
        setBusy(true);

        try {
            if (camera && !(await cameraAllowed())) {
                return;
            }

            const options: Picker.ImagePickerOptions = {
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            };

            const result = camera
                ? await Picker.launchCameraAsync(options)
                : await Picker.launchImageLibraryAsync(options);

            if (!result.canceled) {
                setPhoto(result.assets[0]);
            }
        }
        catch {
            Alert.alert(
                "Не вдалося відкрити фото",
                "Спробуй ще раз або вибери інше джерело."
            );
        }
        finally {
            setBusy(false);
        }
    }

    function chooseSource() {
        Alert.alert(
            "Додати запис",
            "Звідки взяти фото?",
            [
                {
                    text: "Галерея",
                    onPress: () => pick(false),
                },
                {
                    text: "Камера",
                    onPress: () => pick(true),
                },
                {
                    text: "Скасувати",
                    style: "cancel",
                },
            ]
        );
    }

    function cancel() {
        setPhoto(null);
        setCaption("");
    }

    async function save() {
        if (!photo || busy || !caption.trim()) {
            return;
        }

        setBusy(true);

        try {
            const updated = await addEntry(entries, photo, caption);

            setEntries(updated);

            cancel();
        }
        catch {
            Alert.alert(
                "Не вдалося зберегти запис",
                "Перевір вільне місце на телефоні."
            );
        }
        finally {
            setBusy(false);
        }
    }

    function confirmDelete(entry: Entry) {
        Alert.alert(
            "Видалити запис?",
            "Фото зі щоденника й підпис буде видалено.",
            [
                {
                    text: "Скасувати",
                    style: "cancel",
                },
                {
                    text: "Видалити",
                    style: "destructive",

                    onPress: async () => {
                        setBusy(true);

                        try {
                            const updated = await deleteEntry(
                                entries,
                                entry
                            );

                            setEntries(updated);
                        }
                        catch {
                            Alert.alert("Не вдалося видалити запис");
                        }
                        finally {
                            setBusy(false);
                        }
                    },
                },
            ]
        );
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.screen}>

                <Text style={styles.title}>
                    {photo ? "Новий запис" : "Фотощоденник"}
                </Text>

                {failed ? (
                    <View style={styles.empty}>
                        <Text style={styles.caption}>
                            Не вдалося відкрити щоденник
                        </Text>

                        <Pressable onPress={load}>
                            <Text style={styles.link}>
                                Повторити
                            </Text>
                        </Pressable>
                    </View>

                ) : photo ? (

                    <KeyboardAvoidingView
                        style={styles.flex}
                        behavior={
                            Platform.OS === "ios"
                                ? "padding"
                                : undefined
                        }
                    >
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={styles.form}
                        >
                            <Image
                                source={photo.uri}
                                style={styles.image}
                                contentFit="cover"
                            />

                            <Text style={styles.meta}>
                                До стиснення · {size(photo.fileSize)}
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={caption}
                                onChangeText={setCaption}
                                placeholder="Що хочеш запам’ятати?"
                                placeholderTextColor="#64746F"
                                maxLength={80}
                                multiline
                                editable={!busy}
                            />

                            <Text style={styles.meta}>
                                {caption.length} / 80
                            </Text>

                            <Pressable
                                disabled={busy || !caption.trim()}
                                onPress={save}
                                style={[
                                    styles.button,
                                    (busy || !caption.trim()) &&
                                        styles.disabled,
                                ]}
                            >
                                <Text style={styles.action}>
                                    {busy
                                        ? "Зберігаємо…"
                                        : "Зберегти"}
                                </Text>
                            </Pressable>

                            <Pressable
                                disabled={busy}
                                onPress={cancel}
                            >
                                <Text style={styles.link}>
                                    Скасувати
                                </Text>
                            </Pressable>
                        </ScrollView>
                    </KeyboardAvoidingView>

                ) : (

                    <>
                        <FlatList
                            style={styles.flex}
                            data={entries}
                            keyExtractor={item => item.id}
                            contentContainerStyle={styles.list}

                            ListEmptyComponent={
                                <View style={styles.empty}>
                                    <Text style={styles.caption}>
                                        {busy
                                            ? "Завантаження…"
                                            : "Тут будуть твої фото"}
                                    </Text>

                                    {!busy && (
                                        <Text style={styles.meta}>
                                            Додай перший запис із камери
                                            або галереї.
                                        </Text>
                                    )}
                                </View>
                            }

                            renderItem={({ item }) => (
                                <Pressable
                                    style={styles.card}
                                    disabled={busy}
                                    onLongPress={() =>
                                        confirmDelete(item)
                                    }
                                >
                                    <Image
                                        source={item.uri}
                                        style={styles.image}
                                        contentFit="cover"
                                    />

                                    <View style={styles.details}>
                                        <Text style={styles.caption}>
                                            {item.caption}
                                        </Text>

                                        <Text style={styles.meta}>
                                            {new Date(item.date)
                                                .toLocaleString("uk-UA")}
                                        </Text>

                                        <Text style={styles.meta}>
                                            До · {size(item.before)}
                                            {" → "}
                                            Після · {size(item.after)}
                                        </Text>
                                    </View>
                                </Pressable>
                            )}
                        />

                        {entries.length > 0 && (
                            <Text style={styles.hint}>
                                Утримуй запис, щоб видалити його
                            </Text>
                        )}

                        <Pressable
                            style={styles.button}
                            disabled={busy}
                            onPress={chooseSource}
                        >
                            <Text style={styles.action}>
                                ＋ Додати запис
                            </Text>
                        </Pressable>
                    </>
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
}