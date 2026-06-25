let baseUrl = "https://jsonplaceholder.typicode.com/posts";

const cl = console.log;

const postForm = document.getElementById("postForm");
const body = document.getElementById("body");
const title = document.getElementById("title");
const userId = document.getElementById("userId");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const postContainer = document.getElementById("postContainer");

let postArr = [];

const spinner = document.getElementById("spinner");

function snackbar(msg, icon) {
  Swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

function makeApiCall(methodName, apiUrl, body = null) {
  spinner.classList.remove("d-none");
  return new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open(methodName, apiUrl);
    xhr.send(body ? JSON.stringify(body) : null);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status <= 299) {
        let res = JSON.parse(xhr.response);
        resolve(res);
      } else {
        reject(xhr);
      }
    };
    xhr.onerror = function () {
      reject(xhr.response);
    };
  });
}
function creatCard(arr) {
  let result = "";
  arr.forEach((ele) => {
    result += `
    <div class="col-md-3 mt-4"  id="${ele.id}">
          <div class="card">
            <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${ele.title}"><h2>${ele.title}</h2></div>
            <div class="card-body">
              <p>${ele.body}</p>
              <h6>${ele.userId}</h6>
            </div>
            <div class="card-footer d-flex justify-content-between">
            <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
  Edit
</button>

<button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
  Delete
</button>
          </div>
          </div>
        </div>`;
  });
  postContainer.innerHTML = result;
}

function fetchCards() {
  spinner.classList.remove("d-none");
  makeApiCall("GET", baseUrl, null)
    .then((res) => {
      creatCard(res);
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
    })
    .catch((err) => {
      snackbar("something wents wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}
fetchCards();

function onSubmitHandalar(ele) {
  ele.preventDefault();
  spinner.classList.remove("d-none");

  let newObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  postArr.push(newObj);

  makeApiCall("POST", baseUrl, newObj)
    .then((res) => {
      newObj.id = res.id;

      creatSingleCard(newObj);
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
    })
    .catch((err) => {
      snackbar("something wents wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function creatSingleCard(newObj) {
  let div = document.createElement("div");
  div.className = "col-md-3 mt-4";
  div.id = newObj.id;
  div.innerHTML = `
    <div class="card">
    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${newObj.title}"><h2>${newObj.title}</h2></div>
    <div class="card-body">
      <p>${newObj.body}</p>
      <h6>${newObj.userId}</h6>
    </div>
    <div class="card-footer d-flex justify-content-between">
    <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
    Edit
  </button>
  
  <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
    Delete
  </button>
  </div>
  </div>
    
    `;
  postContainer.prepend(div);

  snackbar(`New post add with ID ${newObj.id} successfully`, "success");
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-3").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseUrl}/${editId}`;

  makeApiCall("GET", editUrl, null)
    .then((res) => {
      title.value = res.title;
      body.value = res.body;
      userId.value = res.userId;

      addBtn.classList.add("d-none");
      updateBtn.classList.remove("d-none");

      postForm.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    })
    .catch((err) => {
      cl(err);
      snackbar("something wents wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function updateFun(e) {
  e.preventDefault();
  let updateId = localStorage.getItem("editId");

  let updatedObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  let updateUrl = `${baseUrl}/${updateId}`;

  makeApiCall("PUT", updateUrl, updatedObj)
    .then((res) => {
      console.log(res);
      let card = document.getElementById(updateId);
      card.querySelector(".card-header h2").innerHTML = updatedObj.title;
      card.querySelector(".card-body p").innerHTML = updatedObj.body;
      card.querySelector(".card-body h6").innerHTML = updatedObj.userId;

      snackbar("Post Updated Successfully", "success");

      postForm.reset();

      addBtn.classList.remove("d-none");
      updateBtn.classList.add("d-none");
      card.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    })
    .catch((err) => {
      snackbar("Something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function onDelete(ele) {
  Swal.fire({
    title: "Are you sure?",
    text: "You want to delete it!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      let deleteId = ele.closest(".col-md-3").id;

      let deleteUrl = `${baseUrl}/${deleteId}`;

      makeApiCall("DELETE", deleteUrl, null)
        .then((res) => {
          document.getElementById(deleteId).remove();
        })
        .catch((err) => {
          snackbar("Something went wrong", "error");
        })
        .finally(() => {
          spinner.classList.add("d-none");
        });
      snackbar(`Post delete with ID ${deleteId} successfully`, "success");
    }
  });
}

updateBtn.addEventListener("click", updateFun);

postForm.addEventListener("submit", onSubmitHandalar);
