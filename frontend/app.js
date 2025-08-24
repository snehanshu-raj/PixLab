const $ = (sel) => document.querySelector(sel);

const state = {
  file: null,
  apiBase: "http://127.0.0.1:8000",
  debounceTimer: null,
};

function enableControls(enabled) {
  $("#btn-rgb").disabled = !enabled;
  $("#btn-negative").disabled = !enabled;
  $("#grayscale-method").disabled = !enabled;
  $("#btn-grayscale").disabled = !enabled;
  $("#contrast").disabled = !enabled;
  $("#brightness").disabled = !enabled;
  $("#compress").disabled = !enabled;
  $("#btn-compress").disabled = !enabled;
}

function showResultImage(base64png) {
  $("#rgb-grid").classList.add("hidden");
  $("#result").src = `data:image/png;base64,${base64png}`;
  $("#result").style.display = "block";
}

function showRGB(r, g, b) {
  $("#result").style.display = "none";
  $("#rgb-grid").classList.remove("hidden");
  $("#img-r").src = `data:image/png;base64,${r}`;
  $("#img-g").src = `data:image/png;base64,${g}`;
  $("#img-b").src = `data:image/png;base64,${b}`;
}

async function postForm(url, form) {
  const res = await fetch(url, { method: "POST", body: form });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Request failed");
  }
  return res.json();
}

// =====================
// File Upload + Stats
// =====================
$("#file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  state.file = file;

  const reader = new FileReader();
  reader.onload = () => {
    $("#preview").src = reader.result;
  };
  reader.readAsDataURL(file);

  // Show basic stats
  $("#stat-name").textContent = `Name: ${file.name}`;
  $("#stat-size").textContent = `Size: ${(file.size / 1024).toFixed(2)} KB`;
  $("#stat-format").textContent = `Type: ${file.type}`;
  $("#image-stats").classList.remove("hidden");

  // Get dimensions by loading image
  const img = new Image();
  img.onload = () => {
    $("#stat-dimensions").textContent = `Dimensions: ${img.width} × ${img.height}`;
  };
  img.src = URL.createObjectURL(file);

  enableControls(true);
});

// =====================
// RGB channels
// =====================
$("#btn-rgb").addEventListener("click", async () => {
  if (!state.file) return;
  const form = new FormData();
  form.append("file", state.file);
  try {
    const data = await postForm(`${state.apiBase}/api/rgb_channels`, form);
    showRGB(data.r, data.g, data.b);
  } catch (err) {
    alert(err.message);
  }
});

// =====================
// Negative
// =====================
$("#btn-negative").addEventListener("click", async () => {
  if (!state.file) return;
  const form = new FormData();
  form.append("operation", "negative");
  form.append("file", state.file);
  try {
    const data = await postForm(`${state.apiBase}/api/transform`, form);
    showResultImage(data.image);
  } catch (err) {
    alert(err.message);
  }
});

// =====================
// Grayscale
// =====================
$("#btn-grayscale").addEventListener("click", async () => {
  if (!state.file) return;
  const method = $("#grayscale-method").value;
  const form = new FormData();
  form.append("operation", "grayscale");
  form.append("grayscale_method", method);
  form.append("file", state.file);
  try {
    const data = await postForm(`${state.apiBase}/api/transform`, form);
    showResultImage(data.image);
  } catch (err) {
    alert(err.message);
  }
});

// =====================
// Brightness / Contrast (live)
// =====================
async function updateBC() {
  if (!state.file) return;
  const form = new FormData();
  form.append("operation", "brightness_contrast");
  form.append("contrast", $("#contrast").value);
  form.append("brightness", $("#brightness").value);
  form.append("file", state.file);
  try {
    const data = await postForm(`${state.apiBase}/api/transform`, form);
    showResultImage(data.image);
  } catch (err) {
    console.error(err.message);
  }
}

function debounceUpdateBC() {
  clearTimeout(state.debounceTimer);
  state.debounceTimer = setTimeout(updateBC, 200);
}

$("#contrast").addEventListener("input", (e) => {
  $("#contrast-val").textContent = e.target.value;
  debounceUpdateBC();
});

$("#brightness").addEventListener("input", (e) => {
  $("#brightness-val").textContent = e.target.value;
  debounceUpdateBC();
});

// =====================
// Compression
// =====================
$("#compress").addEventListener("input", (e) => {
  $("#compress-val").textContent = e.target.value;
});

$("#btn-compress").addEventListener("click", async () => {
  if (!state.file) {
    alert("Upload an image first!");
    return;
  }
  const quality = $("#compress").value;
  const form = new FormData();
  form.append("file", state.file);
  form.append("quality", quality);

  try {
    const res = await fetch(`${state.apiBase}/compress`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Compression failed");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    // auto-download compressed image
    const a = document.createElement("a");
    a.href = url;
    a.download = "compressed_image.jpg";
    a.click();
  } catch (err) {
    alert(err.message);
  }
});
