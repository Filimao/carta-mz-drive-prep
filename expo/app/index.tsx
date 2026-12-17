import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import {
  getOptionText,
  loadStudyContent,
  shuffleQuestionOptions,
  shuffleStudyQuestions,
  type AnswerLetter,
  type StudyCategory,
  type StudyQuestion,
} from "@/lib/study";

const ANSWERS: AnswerLetter[] = ["A", "B", "C", "D"];
const SESSION_SIZE = 10;

export default function PracticeScreen() {
  const params = useLocalSearchParams<{ categoryId?: string }>();
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : undefined;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const startedAt = useRef(Date.now());
  const [categories, setCategories] = useState<StudyCategory[]>([]);
  const [questions, setQuestions] = useState<StudyQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<AnswerLetter | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [complete, setComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [failedImageId, setFailedImageId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    void loadStudyContent(categoryId)
      .then((result) => {
        if (!active) return;
        const sessionQuestions = shuffleStudyQuestions(result.questions)
          .slice(0, SESSION_SIZE)
          .map((question) => shuffleQuestionOptions(question));
        setCategories(result.categories);
        setQuestions(sessionQuestions);
        setQuestionIndex(0);
        setSelectedAnswer(null);
        setCorrectCount(0);
        setComplete(false);
        setFailedImageId(null);
        startedAt.current = Date.now();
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
  }, [categoryId, retry]);

  const question = questions[questionIndex];
  const categoryName = categoryId
    ? categories.find((category) => category.id === categoryId)?.name ?? "Tema escolhido"
    : "Todas as questões";

  function chooseAnswer(letter: AnswerLetter) {
    if (!question || selectedAnswer) return;
    setSelectedAnswer(letter);
    if (question.correctAnswer === letter) setCorrectCount((count) => count + 1);
  }

  function advance() {
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((index) => index + 1);
      setSelectedAnswer(null);
      setFailedImageId(null);
      return;
    }
    setComplete(true);
  }

  function restart() {
    setRetry((value) => value + 1);
  }

  const screenTitle = complete ? "Resultado" : "Praticar";

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: screenTitle, headerShown: true, headerLargeTitleEnabled: false }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: Math.max(insets.bottom, 24),
        }}
      >
        {loading ? (
          <View accessibilityLabel="A carregar questões" className="gap-4">
            <View className="h-4 w-32 rounded-control bg-muted" />
            <View className="min-h-[180px] rounded-card bg-card p-5">
              <View className="h-5 w-4/5 rounded-control bg-muted" />
              <View className="mt-4 h-4 w-full rounded-control bg-muted" />
              <View className="mt-2 h-4 w-2/3 rounded-control bg-muted" />
            </View>
            {[0, 1, 2, 3].map((item) => (
              <View key={item} className="min-h-[56px] rounded-control bg-muted" />
            ))}
          </View>
        ) : loadError ? (
          <View className="gap-4 rounded-card bg-card p-5">
            <Text variant="title">As questões não carregaram</Text>
            <Text className="text-muted-foreground">
              Verifique a ligação à internet e tente novamente.
            </Text>
            <Button onPress={() => setRetry((value) => value + 1)}>Tentar novamente</Button>
          </View>
        ) : complete ? (
          <View className="gap-5">
            <View className="gap-3 rounded-hero bg-card p-6">
              <Text variant="caption" className="font-semibold uppercase tracking-wide">
                Sessão concluída
              </Text>
              <Text variant="title" className="text-3xl">
                {correctCount} de {questions.length}
              </Text>
              <Text className="text-muted-foreground">respostas correctas nesta prática</Text>
              <View className="mt-2 h-px bg-border" />
              <Text className="text-muted-foreground">
                Este resultado ainda não foi sincronizado com a sua conta.
              </Text>
            </View>
            <Button onPress={restart}>Praticar novamente</Button>
            <Pressable
              accessibilityRole="button"
              className="min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
              onPress={() => router.push("/temas")}
            >
              <Text className="font-semibold text-primary">Escolher outro tema</Text>
            </Pressable>
          </View>
        ) : !question ? (
          <View className="gap-4 rounded-card bg-card p-5">
            <Text variant="title">Ainda não há questões neste tema</Text>
            <Text className="text-muted-foreground">
              Escolha outro assunto ou tente novamente mais tarde.
            </Text>
            <Button onPress={() => router.push("/temas")}>Ver temas</Button>
          </View>
        ) : (
          <View className="gap-4">
            <View className="flex-row items-center justify-between gap-3">
              <Text variant="caption" className="flex-1 font-semibold">
                {categoryName}
              </Text>
              <Text variant="caption" className="shrink-0 font-semibold">
                Questão {questionIndex + 1} de {questions.length}
              </Text>
            </View>

            <View className="gap-4 rounded-card bg-card p-5">
              {question.imageUrl && failedImageId !== question.id ? (
                <View className="overflow-hidden rounded-control bg-muted">
                  <Image
                    accessibilityLabel="Imagem da questão"
                    source={{ uri: question.imageUrl }}
                    contentFit="contain"
                    cachePolicy="disk"
                    onError={() => setFailedImageId(question.id)}
                    style={{ width: "100%", height: 240 }}
                  />
                </View>
              ) : null}
              <Text variant="subtitle" className="leading-7">
                {question.questionText}
              </Text>
              {question.isVerified ? (
                <Text variant="caption" className="font-semibold text-primary">
                  Questão verificada
                </Text>
              ) : null}
            </View>

            <View className="gap-2">
              {ANSWERS.map((letter) => {
                const isCorrectOption = question.correctAnswer === letter;
                const isSelected = selectedAnswer === letter;
                const resultStyle = selectedAnswer
                  ? isCorrectOption
                    ? "border-primary bg-primary/10"
                    : isSelected
                      ? "border-destructive bg-destructive/10"
                      : "border-border bg-card"
                  : "border-border bg-card";
                return (
                  <Pressable
                    key={letter}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected, disabled: selectedAnswer !== null }}
                    className={`min-h-[60px] flex-row items-start gap-3 rounded-control border px-4 py-4 active:bg-secondary ${resultStyle}`}
                    disabled={selectedAnswer !== null}
                    onPress={() => chooseAnswer(letter)}
                  >
                    <Text className="w-6 shrink-0 font-bold text-primary">{letter}</Text>
                    <Text className="flex-1 leading-6">{getOptionText(question, letter)}</Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedAnswer ? (
              <View className="gap-2 rounded-card bg-muted p-4">
                <Text variant="subtitle" className={
                  selectedAnswer === question.correctAnswer ? "text-primary" : "text-destructive"
                }>
                  {selectedAnswer === question.correctAnswer
                    ? "Resposta certa"
                    : `Resposta certa: ${question.correctAnswer}`}
                </Text>
                {question.explanation ? <Text>{question.explanation}</Text> : null}
                {question.tip ? <Text className="text-muted-foreground">Dica: {question.tip}</Text> : null}
                {question.legalReference ? (
                  <Text variant="caption">Referência: {question.legalReference}</Text>
                ) : null}
              </View>
            ) : null}

            {selectedAnswer ? (
              <Button onPress={advance}>
                {questionIndex + 1 < questions.length ? "Seguinte" : "Ver resultado"}
              </Button>
            ) : null}

            <Pressable
              accessibilityRole="button"
              className="min-h-[44px] items-center justify-center rounded-control active:bg-secondary"
              onPress={() => router.push("/temas")}
            >
              <Text className="font-semibold text-primary">Mudar de tema</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
