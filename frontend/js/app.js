/**
 * 업무 말투 변환기 프론트엔드 인터랙션 및 API 연동 스크립트
 */

const API_BASE = window.location.protocol === "file:" ? "http://localhost:8000" : "";

const TARGET_LABELS = {
  boss: "상사 / 임원",
  colleague: "타팀 동료",
  client: "고객 / 외부",
  team: "팀 내 동료",
};

const targetButtons = document.querySelectorAll(".target-btn");
const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const charCountEl = document.getElementById("charCount");
const targetBadgeEl = document.getElementById("targetBadge");
const statusMessageEl = document.getElementById("statusMessage");
const convertBtn = document.getElementById("convertBtn");
const convertBtnLabel = convertBtn.querySelector(".btn-label");
const copyBtn = document.getElementById("copyBtn");

/**
 * 상태 메시지를 화면에 표시한다.
 * @param {string} message 표시할 안내 문구
 * @param {boolean} isLoading 로딩 상태 여부
 */
function setStatus(message, isLoading = false) {
  statusMessageEl.textContent = message;
  statusMessageEl.classList.toggle("is-loading", isLoading);
}

/**
 * 변환 API 호출 중 로딩 UI 상태를 전환한다.
 * @param {boolean} loading 로딩 중 여부
 */
function setLoading(loading) {
  convertBtn.disabled = loading;
  convertBtn.classList.toggle("is-loading", loading);
  convertBtnLabel.textContent = loading ? "변환 중..." : "변환하기";

  if (loading) {
    setStatus("말투를 변환하고 있습니다...", true);
  }
}

/**
 * 수신 대상 버튼 클릭 시 단일 선택(.active)을 유지한다.
 */
targetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    targetButtons.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    const target = button.dataset.target;
    targetBadgeEl.textContent = TARGET_LABELS[target] || target;
  });
});

/**
 * 원문 글자 수를 실시간 표시한다.
 */
inputTextEl.addEventListener("input", () => {
  charCountEl.textContent = `${inputTextEl.value.length}자`;
  if (statusMessageEl.textContent && !convertBtn.disabled) {
    setStatus("");
  }
});

/**
 * 말투 변환 API를 호출해 결과를 출력한다.
 */
async function convertTone() {
  const text = inputTextEl.value.trim();
  const activeBtn = document.querySelector(".target-btn.active");
  const targetAudience = activeBtn?.dataset.target;

  if (!text) {
    setStatus("변환할 내용을 입력해주세요.");
    inputTextEl.focus();
    return;
  }

  if (!targetAudience) {
    setStatus("수신 대상을 선택해주세요.");
    return;
  }

  setLoading(true);
  copyBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: targetAudience }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "변환 요청 처리에 실패했습니다.");
    }

    outputTextEl.value = data.converted_text;
    copyBtn.disabled = !data.converted_text;
    setStatus("");
  } catch (error) {
    setStatus(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
  } finally {
    setLoading(false);
  }
}

/**
 * 변환된 결과를 클립보드에 복사한다.
 */
async function copyResult() {
  const resultText = outputTextEl.value;
  if (!resultText) {
    return;
  }

  try {
    await navigator.clipboard.writeText(resultText);
    copyBtn.textContent = "복사됨";
    copyBtn.classList.add("is-copied");
    setTimeout(() => {
      copyBtn.textContent = "복사하기";
      copyBtn.classList.remove("is-copied");
    }, 2000);
  } catch {
    setStatus("클립보드 복사에 실패했습니다. 직접 선택해 복사해주세요.");
  }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
