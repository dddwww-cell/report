$(function () {
  const STORAGE_KEY = "readingLog.books";
  let books = [];
  let nextId = 1;
  let currentFilter = "all";
  let keyword = "";
  let chart = null;

  /* ---------- localStorage ---------- */
  function saveBooks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (e) {
      showState("error", "저장 실패: " + e.message);
    }
  }

  function loadSavedBooks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw !== null ? JSON.parse(raw) : null; // 저장된 적 없으면 null
    } catch (e) {
      return null; // 깨진 데이터면 없는 것으로 처리
    }
  }

  /* ---------- 상태 안내 ---------- */
  function showState(type, msg) {
    $("#state-box").removeClass().addClass(type).text(msg).show();
  }
  function hideState() {
    $("#state-box").removeClass().hide();
  }

  /* ---------- 차트 (Chart.js) ---------- */
  function updateChart() {
    const labels = ["읽고 싶음", "읽는 중", "완독"];
    const counts = labels.map(s => books.filter(b => b.status === s).length);
    if (chart) {
      chart.data.datasets[0].data = counts;
      chart.update();
      return;
    }
    chart = new Chart($("#statusChart"), {
      type: "doughnut",
      data: {
        labels,
        datasets: [{ data: counts, backgroundColor: ["#74c0fc", "#ffd43b", "#69db7c"] }]
      }
    });
  }

  /* ---------- 목록 렌더링 ---------- */
  function render() {
    const $list = $("#book-list").empty();
    const filtered = books.filter(
      b => (currentFilter === "all" || b.status === currentFilter) && b.title.includes(keyword)
    );

    updateChart();

    if (filtered.length === 0) {
      showState("empty", "표시할 책이 없습니다.");
      return;
    }
    hideState();

    filtered.forEach(b => {
      $("<li>").attr("data-id", b.id)
        .append($("<span>").addClass("info").text(b.title + " - " + b.author))
        .append($("<span>").addClass("badge").text(b.status))
        .append($("<button>").addClass("delete").text("삭제"))
        .appendTo($list);
    });

    // jQuery 확장: 순서대로 나타나는 효과
    $list.children("li").hide().each(function (i) {
      $(this).delay(i * 80).fadeIn(300);
    });
  }

  /* ---------- 데이터 불러오기 ---------- */
  function startWith(data) {
    books = data;
    nextId = Math.max(0, ...books.map(b => b.id)) + 1;
    render();
  }

  function loadBooks() {
    const saved = loadSavedBooks();
    if (saved !== null) {            // 1) localStorage에 저장된 데이터 우선 사용
      startWith(saved);
      return;
    }
    showState("loading", "책 목록을 불러오는 중...");   // 2) 처음이면 fetch로 초기 데이터
    fetch("books.json")
      .then(res => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(data => {
        startWith(data);
        saveBooks();                 // 불러온 초기 데이터를 저장
      })
      .catch(err => showState("error", "불러오기 실패: " + err.message));
  }

  /* ---------- 이벤트 ---------- */
  // 추가
  $("#book-form").on("submit", function (e) {
    e.preventDefault();
    const title = $("#title").val().trim();
    const author = $("#author").val().trim();
    if (!title || !author) {
      showState("error", "제목과 저자를 모두 입력해주세요.");
      return;
    }
    books.push({ id: nextId++, title, author, status: $("#status").val() });
    saveBooks();
    this.reset();
    render();
    showState("success", "책이 추가되었습니다!");
    setTimeout(function () {
      if ($("#state-box").hasClass("success")) hideState();
    }, 1500);
  });

  // 삭제 (이벤트 위임 + 체이닝 애니메이션)
  $("#book-list").on("click", ".delete", function () {
    const $li = $(this).closest("li");
    const id = $li.data("id");
    $li.css("background", "#ffe3e3")
       .animate({ opacity: 0 }, 200)
       .slideUp(200, function () {
         books = books.filter(b => b.id !== id);
         saveBooks();
         render();
       });
  });

  // 상태 필터
  $("#filters").on("click", ".filter", function () {
    $(".filter").removeClass("active");
    $(this).addClass("active");
    currentFilter = $(this).data("status");
    render();
  });

  // 검색
  $("#search").on("keyup", function () {
    keyword = $(this).val().trim();
    render();
  });

  // 데이터 초기화: 저장 데이터를 지우고 books.json으로 다시 시작
  $("#reset").on("click", function () {
    localStorage.removeItem(STORAGE_KEY);
    loadBooks();
  });

  loadBooks();
});