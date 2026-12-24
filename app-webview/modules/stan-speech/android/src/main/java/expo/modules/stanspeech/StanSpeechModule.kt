package expo.modules.stanspeech

import android.os.Bundle
import android.speech.tts.TextToSpeech
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class StanSpeechModule : Module() {
  private var engine: TextToSpeech? = null
  @Volatile private var ready = false

  override fun definition() = ModuleDefinition {
    Name("StanSpeech")
    OnCreate {
      appContext.reactContext?.applicationContext?.let { context ->
        engine = TextToSpeech(context) { status -> ready = status == TextToSpeech.SUCCESS }
      }
    }
    Function("voices") {
      if (ready) engine?.voices.orEmpty().filter {
        it.locale.language == "ko" && !it.isNetworkConnectionRequired &&
          !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
      }.sortedByDescending { it.quality }.map { it.name } else emptyList<String>()
    }
    Function("say") { text: String, name: String, volume: Double, rate: Double, pitch: Double ->
      val tts = engine
      val local = tts?.voices?.find {
        it.name == name && it.locale.language == "ko" && !it.isNetworkConnectionRequired
      }
      if (tts == null || !ready || local == null || text.length > 64 ||
          tts.setVoice(local) != TextToSpeech.SUCCESS) false
      else {
        tts.setSpeechRate(rate.toFloat().coerceIn(0.8f, 1.25f))
        tts.setPitch(pitch.toFloat().coerceIn(0.7f, 1.25f))
        val params = Bundle().apply {
          putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume.toFloat().coerceIn(0f, 1f))
        }
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, "hero") == TextToSpeech.SUCCESS
      }
    }
    Function("stop") { engine?.stop(); Unit }
    OnActivityEntersBackground { engine?.stop() }
    OnDestroy {
      ready = false
      engine?.stop()
      engine?.shutdown()
      engine = null
    }
  }
}
