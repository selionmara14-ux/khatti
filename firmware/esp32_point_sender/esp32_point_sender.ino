// ESP32: يبعت نقاط الكتابة للتطبيق على نفس الشبكة (UDP).
// النسخة دي بتبعت نقاط تجريبية عشان نتأكد من المسار قبل توصيل الحساسات.

#include <WiFi.h>
#include <WiFiUdp.h>

const char* WIFI_SSID = "khatti-setup";
const char* WIFI_PASS = "change-me";
const IPAddress PHONE_IP(192, 168, 4, 2);
const uint16_t PORT = 4210;

WiFiUDP udp;
uint32_t startedAt = 0;
float phase = 0;

void sendPoint(float x, float y, uint32_t t, bool press, const char* edge = "") {
  char line[128];
  if (edge[0]) {
    snprintf(line, sizeof(line), "{\"x\":%.2f,\"y\":%.2f,\"t\":%lu,\"press\":%d,\"%s\":1}\n", x, y, t, press ? 1 : 0, edge);
  } else {
    snprintf(line, sizeof(line), "{\"x\":%.2f,\"y\":%.2f,\"t\":%lu,\"press\":%d}\n", x, y, t, press ? 1 : 0);
  }
  udp.beginPacket(PHONE_IP, PORT);
  udp.write((const uint8_t*)line, strlen(line));
  udp.endPacket();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print('.');
  }
  udp.begin(PORT);
  startedAt = millis();
}

void loop() {
  // TODO: استبدل النقاط دي بقراءة الحساس (MPU-6050 أو الحساس البصري).
  const uint32_t t = millis() - startedAt;
  if (t % 4000 < 1500) {
    phase += 0.35f;
    const float x = 40 + 60 * sin(phase * 0.4f);
    const float y = 30 + 25 * sin(phase);
    sendPoint(x, y, t, true, (t % 4000 < 20) ? "start" : "");
  } else if (t % 4000 < 1520) {
    sendPoint(0, 0, t, false, "end");
  }
  delay(16);
}
