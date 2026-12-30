import { requireOptionalNativeModule } from "expo";

// null inside Expo Go, which doesn't contain our Kotlin code
export default requireOptionalNativeModule<{ show(title: string, body: string): void }>("PinnedNote");
