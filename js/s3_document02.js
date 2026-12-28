// 1. id로 가져오기: 요소 하나를 반환합니다.
const titleById = document.getElementById("title");
console.log("getElementById('title')", titleById);

// 2. class로 가져오기: 같은 class를 가진 요소들을 HTMLCollection으로 반환합니다.
const textsByClass = document.getElementsByClassName("text");
console.log("getElementsByClassName('text')", textsByClass);

// 3. tag 이름으로 가져오기: 같은 태그의 요소들을 HTMLCollection으로 반환합니다.
const itemsByTag = document.getElementsByTagName("li");
console.log("getElementsByTagName('li')", itemsByTag);

// 4. name 속성으로 가져오기: NodeList를 반환합니다.
const inputsByName = document.getElementsByName("user");
console.log("getElementsByName('user')", inputsByName);

// 5. CSS 선택자로 하나 가져오기: 조건에 맞는 첫 번째 요소를 반환합니다.
const buttonByQuery = document.querySelector("#button");
console.log("querySelector('#button')", buttonByQuery);

// 6. CSS 선택자로 여러 개 가져오기: 조건에 맞는 모든 요소를 NodeList로 반환합니다.
const itemsByQueryAll = document.querySelectorAll("#list .item");
console.log("querySelectorAll('#list .item')", itemsByQueryAll);

// 7. 가져온 요소의 텍스트와 속성 읽기
console.log("title 텍스트:", titleById.textContent);
console.log("input 값:", document.querySelector("#input").value);

// 8. 부모/자식/형제 요소 이동
const list = document.querySelector("#list");
console.log("ul의 자식 개수:", list.children.length);
console.log("첫 번째 li의 부모:", itemsByTag[0].parentElement);
console.log("첫 번째 li의 다음 형제:", itemsByTag[0].nextElementSibling);

// 9. 이벤트 연결 예시: 버튼 클릭 시 title 텍스트 변경
buttonByQuery.addEventListener("click", () => {
    titleById.textContent = "버튼을 눌렀습니다!";
});
