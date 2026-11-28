import { useState } from "react";
import type { ReactNode } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import SettingsScreenHeader from "@/components/settingsScreenHeader";

const SUPPORT_EMAIL =
  process.env.EXPO_PUBLIC_PRODUCTION_EMAIL ?? "marstech79@gmail.com";
const PROBLEM_TYPES = ["Bug", "Account", "Other"];

export default function HelpAndSupportSettings() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [problemType, setProblemType] = useState("Bug");
  const [description, setDescription] = useState("");

  const sendReport = async () => {
    if (!name.trim() || !email.trim() || !description.trim()) {
      Alert.alert(
        "Complete the form",
        "Please add your name, email, and a description of the problem.",
      );
      return;
    }

    const subject = encodeURIComponent(`Support request: ${problemType}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nReply email: ${email.trim()}\nProblem type: ${problemType}\n\nWhat happened?\n${description.trim()}`,
    );
    const mailto = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    try {
      await Linking.openURL(mailto);
    } catch {
      Alert.alert(
        "Unable to open email",
        `Please contact our support team at ${SUPPORT_EMAIL}.`,
      );
    }
  };

  const openSupportEmail = async () => {
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}`);
    } catch {
      Alert.alert("Contact support", `Email us at ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      <SettingsScreenHeader
        title="Help & Support"
        subtitle="We’re here to help"
      />
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          className="flex-1 py-3"
          contentContainerClassName="px-5 pb-10 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-5 rounded-2xl bg-neutral-100 p-3 dark:bg-neutral-900">
            <Text className="text-base font-semibold text-neutral-900 dark:text-white">
              Having a problem?
            </Text>
            <Text className="mt-1 text-sm leading-5 text-neutral-600 dark:text-neutral-400">
              Tell us what happened and we’ll get back to you using the email
              you provide.
            </Text>
          </View>

          <Text className="mb-4 text-lg font-bold text-neutral-900 dark:text-white">
            Submit a problem
          </Text>

          <FormField label="Your name">
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="#888"
              autoCapitalize="words"
              className="rounded-xl dark:border bg-neutral-200 px-4 py-3 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </FormField>

          <FormField label="Contact email">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#888"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              className="rounded-xl dark:border bg-neutral-200 px-4 py-3 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </FormField>

          <FormField label="What do you need help with?">
            <View className="flex-row flex-wrap gap-2">
              {PROBLEM_TYPES.map((type) => {
                const selected = problemType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setProblemType(type)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    className={`rounded-full border px-4 py-2 ${
                      selected
                        ? "border-blue-600 bg-blue-600"
                        : "border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        selected
                          ? "text-white"
                          : "text-neutral-700 dark:text-neutral-300"
                      }`}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FormField>

          <FormField label="Describe the problem">
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="What happened? Include any steps that help us understand the issue."
              placeholderTextColor="#888"
              multiline
              textAlignVertical="top"
              className="min-h-32 rounded-xl dark:border bg-neutral-200 px-4 py-3 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </FormField>

          <TouchableOpacity
            onPress={sendReport}
            accessibilityRole="button"
            className="mt-1 flex-row items-center justify-center rounded-xl bg-blue-600 py-4"
          >
            <Ionicons name="send-outline" size={18} color="white" />
            <Text className="ml-2 font-semibold text-white">
              Send support request
            </Text>
          </TouchableOpacity>
          <Text className="mt-2 text-center text-xs text-neutral-500 dark:text-neutral-400">
            Your email app will open with the request ready to send.
          </Text>

          <View className="my-6 h-px bg-neutral-200 dark:bg-neutral-800" />

          <Text className="mb-3 text-lg font-bold text-neutral-900 dark:text-white">
            Contact support
          </Text>
          <TouchableOpacity
            onPress={openSupportEmail}
            accessibilityRole="button"
            className="flex-row items-center rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-blue-50 dark:bg-neutral-800">
              <Ionicons name="mail-outline" size={20} color="#2563eb" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-neutral-900 dark:text-white">
                Email us
              </Text>
              <Text className="mt-0.5 text-sm text-neutral-600 dark:text-neutral-400">
                {SUPPORT_EMAIL}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#888" />
          </TouchableOpacity>
          <Text className="mt-3 text-xs leading-5 text-neutral-500 dark:text-neutral-500">
            Please avoid including passwords or other sensitive information in
            your message.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">
        {label}
      </Text>
      {children}
    </View>
  );
}
