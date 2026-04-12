import { toText } from "@std/streams";
import * as translateGemma from "./translate-gemma.ts";
// Larger detectors are slower for a very marginal improvement; extra small is fine.
import { eld } from "eld/extrasmall";

const asyncIterableToReadableStream = (
  iterable: AsyncIterable<string>,
): ReadableStream<Uint8Array> => {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of iterable) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
};

const main = async () => {
  if (Deno.args.length) {
    console.error("no arguments expected");
    Deno.exit(1);
  }

  const source = await toText(Deno.stdin.readable);
  if (!source) {
    console.error("no input?");
    Deno.exit(1);
  }

  const { language: rawSourceLanguage } = eld.detect(source);
  if (!rawSourceLanguage) {
    console.error("can't detect language");
    Deno.exit(1);
  }

  const { locale: rawTargetLanguage } = Intl.DateTimeFormat().resolvedOptions();

  const resultGenerator = translateGemma.translate({
    sourceLanguage: translateGemma.normalizeLanguage(rawSourceLanguage),
    targetLanguage: translateGemma.normalizeLanguage(rawTargetLanguage),
    source: source,
  });
  const resultStream = asyncIterableToReadableStream(resultGenerator);
  await resultStream.pipeTo(Deno.stdout.writable);
};

await main();
