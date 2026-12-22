import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ImagePickerAsset } from "expo-image-picker";

export type Entry = {
    id: string;
    uri: string;
    caption: string;
    date: number;
    before?: number;
    after: number;
};

const folder = new Directory(Paths.document, "diary");

const key = "photo-diary-v1";


export async function loadEntries(): Promise<Entry[]> {
    folder.create({
        idempotent: true,
        intermediates: true,
    });

    const json = await AsyncStorage.getItem(key);

    const entries: Entry[] = json ? JSON.parse(json) : [];

    return entries.map(entry => ({
        ...entry,
        uri: new File(folder, entry.id + ".jpg").uri,
    }));
}

export async function addEntry(
    entries: Entry[],
    photo: ImagePickerAsset,
    caption: string
) {
    const editor = ImageManipulator.manipulate(photo.uri);

    const width = Math.min(
        photo.width,
        Math.floor(photo.height * 4 / 3)
    );

    const height = Math.round(width * 3 / 4);

    if (width > 0 &&
        (width !== photo.width || height !== photo.height)) {

        editor.crop({
            width,
            height,
            originX: Math.floor((photo.width - width) / 2),
            originY: Math.floor((photo.height - height) / 2),
        });
    }

    editor.resize({
        width: 1200,
    });

    const image = await editor.renderAsync();

    const jpeg = await image.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.7,
    });

    const temp = new File(jpeg.uri);

    const date = Date.now();

    const id = date + "-" + Math.random().toString(36).slice(2);

    const file = new File(folder, id + ".jpg");

    try {
        await temp.copy(file);

        const entry: Entry = {
            id,
            date,
            uri: file.uri,
            caption: caption.trim(),
            before: photo.fileSize ?? new File(photo.uri).size,
            after: file.size,
        };

        const next = [entry, ...entries];

        await AsyncStorage.setItem(key, JSON.stringify(next));

        return next;
    }
    catch (error) {
        if (file.exists) {
            file.delete();
        }

        throw error;
    }
    finally {
        try {
            if (temp.exists) {
                temp.delete();
            }
        }
        catch {

        }
    }
}

export async function deleteEntry(
    entries: Entry[],
    entry: Entry
) {
    const next = entries.filter(item => item.id !== entry.id);

    const file = new File(folder, entry.id + ".jpg");

    await AsyncStorage.setItem(key, JSON.stringify(next));

    try {
        if (file.exists) {
            file.delete();
        }
    }
    catch (error) {
        await AsyncStorage.setItem(key, JSON.stringify(entries));

        throw error;
    }

    return next;
}