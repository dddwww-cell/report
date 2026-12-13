$(function () {
  let books = [{ id: 1, title: "클린 코드", author: "로버트 마틴", status: "읽는 중" }];
  let nextId = 2;
  let currentFilter = "all";
  let keyword = "";

  // DOM 조작: 목록 다시 그리기
  function render() {
    const $list = $("#book-list").empty();
    books
      .filter(b => (currentFilter === "all" || b.status === currentFilter) && b.title.includes(keyword))
      .forEach(b => {
        $("<li>").attr("data-id", b.id)
          .append($("<span>").addClass("info").text(b.title + " - " + b.author))
          .append($("<span>").addClass("badge").text(b.status))
          .append($("<button>").addClass("delete").text("삭제"))
          .appendTo($list);
      });
  }

  // 이벤트 1: 책 추가
  $("#book-form").on("submit", function (e) {
    e.preventDefault();
    const title = $("#title").val().trim();
    const author = $("#author").val().trim();
    if (!title || !author) return;
    books.push({ id: nextId++, title, author, status: $("#status").val() });
    this.reset();
    render();
  });

  // 이벤트 2: 삭제 (동적으로 생긴 요소라 이벤트 위임 사용)
  $("#book-list").on("click", ".delete", function () {
    const id = $(this).closest("li").data("id");
    books = books.filter(b => b.id !== id);
    render();
  });

  // 이벤트 3: 상태 필터
  $("#filters").on("click", ".filter", function () {
    $(".filter").removeClass("active");
    $(this).addClass("active");
    currentFilter = $(this).data("status");
    render();
  });

  // 이벤트 4: 검색
  $("#search").on("keyup", function () {
    keyword = $(this).val().trim();
    render();
  });

  render();
});