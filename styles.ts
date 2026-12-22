import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },

    screen: {
        flex: 1,
        backgroundColor: "#F6F5EF",
        paddingHorizontal: 18,
    },

    title: {
        fontSize: 30,
        fontWeight: "800",
        color: "#19392F",
        marginVertical: 18,
    },

    list: {
        flexGrow: 1,
        gap: 18,
        paddingBottom: 14,
    },

    empty: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
    },

    form: {
        gap: 12,
        paddingBottom: 24,
    },

    card: {
        backgroundColor: "white",
        borderRadius: 20,
        overflow: "hidden",
    },

    image: {
        width: "100%",
        aspectRatio: 4 / 3,
        backgroundColor: "#DBE5DF",
        borderRadius: 16,
    },

    details: {
        padding: 16,
        gap: 6,
    },

    caption: {
        fontSize: 19,
        fontWeight: "600",
        color: "#d8ae39",
    },

    meta: {
        color: "#526761",
        fontSize: 14,
    },

    hint: {
        color: "#526761",
        textAlign: "center",
        marginVertical: 8,
    },

    input: {
        backgroundColor: "white",
        color: "#e99f30",
        padding: 16,
        borderRadius: 14,
        fontSize: 17,
        minHeight: 90,
        textAlignVertical: "top",
    },

    button: {
        backgroundColor: "#0dc517",
        borderRadius: 16,
        padding: 17,
        marginVertical: 8,
    },

    disabled: {
        opacity: 0.5,
    },

    action: {
        color: "white",
        textAlign: "center",
        fontSize: 17,
        fontWeight: "700",
    },

    link: {
        color: "#12604E",
        fontWeight: "600",
        textAlign: "center",
        padding: 12,
        fontSize: 16,
    },
});