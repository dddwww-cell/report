$(function () {
  let books = [];
  let nextId = 1;
  let currentFilter = "all";
  let keyword = "";

  // 상태 안내: loading / error / empty / success / input-error
  function showState(type, msg) {
    $("#state-box").removeClass().addClass(type).text(msg).show();
  }
  function hideState() {
    $("#state-box").removeClass().hide();
  }

  function render() {
    const $list = $("#book-list").empty();
    const filtered = books.filter(
      b => (currentFilter === "all" || b.status === currentFilter) && b.title.includes(keyword)
    );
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
  }

  // 비동기 통신: fetch로 JSON 조회
  function loadBooks() {
    showState("loading", "책 목록을 불러오는 중...");
    fetch("books.json")
      .then(res => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(data => {
        books = data;
        nextId = Math.max(0, ...books.map(b => b.id)) + 1;
        render();
      })
      .catch(err => showState("error", "불러오기 실패: " + err.message));
  }

  $("#book-form").on("submit", function (e) {
    e.preventDefault();
    const title = $("#title").val().trim();
    const author = $("#author").val().trim();
    if (!title || !author) {
      showState("error", "제목과 저자를 모두 입력해주세요."); // 입력 오류
      return;
    }
    books.push({ id: nextId++, title, author, status: $("#status").val() });
    this.reset();
    render();
    showState("success", "책이 추가되었습니다!"); // 처리 완료
    setTimeout(hideState, 1500);
  });

  $("#book-list").on("click", ".delete", function () {
    const id = $(this).closest("li").data("id");
    books = books.filter(b => b.id !== id);
    render();
  });

  $("#filters").on("click", ".filter", function () {
    $(".filter").removeClass("active");
    $(this).addClass("active");
    currentFilter = $(this).data("status");
    render();
  });

  $("#search").on("keyup", function () {
    keyword = $(this).val().trim();
    render();
  });

  loadBooks();
});