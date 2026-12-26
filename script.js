(function () {
  "use strict";

  var STORAGE_KEY = "prompt-studio:draft";

  var PRESETS = {
    review: [
      "你是一位资深代码审查工程师，请对以下代码进行审查。",
      "",
      "【审查维度】",
      "1. 正确性与潜在边界问题",
      "2. 可读性与命名规范",
      "3. 性能与安全隐患",
      "",
      "【输出要求】",
      "按「问题位置 / 问题描述 / 修改建议」三栏列出，并给出一份优化后的完整代码。"
    ].join("\n"),
    write: [
      "你是一位内容策划，请围绕指定主题撰写一篇短文。",
      "",
      "【背景与受众】",
      "主题：待填写；受众：待填写；语气：清晰、克制、有说服力。",
      "",
      "【输出要求】",
      "包含标题、3 个小节与一句总结，总字数控制在 600 字以内，避免空泛套话。"
    ].join("\n"),
    analyze: [
      "你是一位数据分析师，请分析下方数据并给出结论。",
      "",
      "【数据】",
      "（在此粘贴表格或 CSV 数据）",
      "",
      "【输出要求】",
      "1. 概括 3 条关键发现，并附支撑数值",
      "2. 指出可能的异常或数据质量问题",
      "3. 给出 2 条可执行的下一步建议"
    ].join("\n")
  };

  var input = document.getElementById("prompt-input");
  var copyBtn = document.getElementById("copy-btn");
  var copyBtnText = document.getElementById("copy-btn-text");
  var clearBtn = document.getElementById("clear-btn");
  var charCount = document.getElementById("char-count");
  var lineCount = document.getElementById("line-count");
  var saveState = document.getElementById("save-state");
  var toast = document.getElementById("toast");
  var chips = document.querySelectorAll("[data-preset]");

  var toastTimer = null;
  var resetBtnTimer = null;

  function showToast(message, type) {
    toast.textContent = message;
    toast.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  function updateStats() {
    var value = input.value;
    charCount.textContent = value.length + " 字符";
    lineCount.textContent = (value ? value.split("\n").length : 1) + " 行";
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, input.value);
      saveState.textContent = "已自动保存";
    } catch (err) {
      saveState.textContent = "仅当前会话";
    }
  }

  function loadDraft() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        input.value = saved;
        saveState.textContent = "已恢复草稿";
        return;
      }
    } catch (err) {
      saveState.textContent = "仅当前会话";
    }
    input.value = PRESETS.review;
    saveState.textContent = "示例提示词";
  }

  function fallbackCopy(text) {
    var helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  function copyPrompt() {
    var text = input.value;
    if (!text.trim()) {
      showToast("提示词为空，无法复制", "error");
      input.focus();
      return;
    }

    function finish(ok) {
      if (ok) {
        copyBtn.classList.add("copied");
        copyBtnText.textContent = "已复制";
        showToast("已复制到剪贴板", "success");
        clearTimeout(resetBtnTimer);
        resetBtnTimer = setTimeout(function () {
          copyBtn.classList.remove("copied");
          copyBtnText.textContent = "复制提示词";
        }, 1800);
      } else {
        showToast("复制失败，请手动选中文本复制", "error");
      }
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { finish(true); },
        function () { finish(fallbackCopy(text)); }
      );
    } else {
      finish(fallbackCopy(text));
    }
  }

  input.addEventListener("input", function () {
    updateStats();
    saveDraft();
  });

  copyBtn.addEventListener("click", copyPrompt);

  clearBtn.addEventListener("click", function () {
    if (!input.value) {
      showToast("编辑器已经是空的");
      return;
    }
    input.value = "";
    updateStats();
    saveDraft();
    input.focus();
    showToast("已清空编辑器");
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-preset");
      if (!PRESETS[key]) return;
      input.value = PRESETS[key];
      updateStats();
      saveDraft();
      input.focus();
      showToast("已载入「" + chip.textContent + "」模板", "success");
    });
  });

  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      copyPrompt();
    }
  });

  loadDraft();
  updateStats();
})();
