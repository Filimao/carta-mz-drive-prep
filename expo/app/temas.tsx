import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { Text } from "@/components/ui/Text";
import { loadStudyContent, type StudyCategory } from "@/lib/study";
import { symbolProps } from "@/lib/symbols";

export default function TopicsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [categories, setCategories] = useState<StudyCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    void loadStudyContent()
      .then((result) => {
        if (active) setCategories(result.categories);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: "Temas", headerShown: true, headerLargeTitleEnabled: false }} />
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: Math.max(insets.bottom, 24),
          gap: 8,
        }}
        ListHeaderComponent={
          <View className="mb-4 gap-2">
            <Text variant="subtitle">Escolha um assunto</Text>
            <Text className="text-muted-foreground">As questões e fotografias vêm do mesmo catálogo da web.</Text>
            {loadError ? (
              <View className="mt-3 gap-3 rounded-card bg-card p-4">
                <Text>Não foi possível carregar os temas. Verifique a internet.</Text>
                <Pressable
                  accessibilityRole="button"
                  className="min-h-[44px] justify-center rounded-control active:bg-secondary"
                  onPress={() => setRetry((value) => value + 1)}
                >
                  <Text className="font-semibold text-primary">Tentar novamente</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="gap-3">
              {[0, 1, 2, 3].map((item) => (
                <View key={item} className="min-h-[64px] rounded-card bg-muted" />
              ))}
            </View>
          ) : loadError ? undefined : (
            <View className="gap-2 rounded-card bg-card p-4">
              <Text variant="subtitle">Ainda não há temas disponíveis</Text>
              <Text className="text-muted-foreground">Tente novamente quando houver ligação.</Text>
            </View>
          )
        }
        ListFooterComponent={loading ? <ActivityIndicator className="mt-4" /> : undefined}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            className="min-h-[72px] flex-row items-center gap-4 rounded-card bg-card px-4 py-3 active:bg-secondary"
            onPress={() => router.push({ pathname: "/", params: { categoryId: item.id } })}
          >
            <View className="h-11 w-11 items-center justify-center rounded-control bg-primary/10">
              <SymbolView {...symbolProps("book.closed.fill", { android: "menu_book" })} size={22} />
            </View>
            <View className="flex-1 gap-1">
              <Text className="font-semibold">{item.name}</Text>
              {item.description ? (
                <Text className="text-muted-foreground" numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}