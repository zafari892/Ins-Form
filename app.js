
const district = document.getElementById('district');
const category = document.getElementById('category');
const search = document.getElementById('search');
const formList = document.getElementById('formList');
const emptyMessage = document.getElementById('emptyMessage');
const resultCount = document.getElementById('resultCount');

const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const formPreview = document.getElementById('formPreview');
const photoStatus = document.getElementById('photoStatus');
const downloadBtn = document.getElementById('downloadBtn');

let selectedPhoto = null;
let selectedForm = null;

const availableForms = [
  {
    id: 'family-lahore',
    district: 'Lahore',
    category: 'Family',
    title: 'Family Institution Form',
    subtitle: 'Senior Civil Judge (Family Division), District Lahore',
    image: 'assets/family-institution-lahore.jpg',
    photo: {
      left: 78.65,
      top: 6.62,
      width: 20.25,
      height: 16.919
    }
  },
  {do
    id: 'civil-lahore',
    district: 'Lahore',
    category: 'Civil',
    title: 'Civil Institution Form',
    subtitle: 'Civil Court, District Lahore',
    image: 'assets/civil-institution-lahore.jpg',
    photo: {
      left: 78.65,
      top: 5.851,
      width: 20.25,
      height: 14.612
    }
  }
];

function renderForms() {
  const q = search.value.trim().toLowerCase();

  const matches = availableForms.filter(f =>
    (!district.value || f.district === district.value) &&
    (!category.value || f.category === category.value) &&
    (!q || (f.title + ' ' + f.subtitle + ' ' +
      f.district + ' ' + f.category).toLowerCase().includes(q))
  );

  formList.innerHTML = '';
  selectedForm = null;

  matches.forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'form-card';

    b.innerHTML =
      '<span class="file-icon">JPG</span>' +
      '<span class="form-card-copy"><strong></strong><small></small></span>' +
      '<span class="arrow">→</span>';

    b.querySelector('strong').textContent = f.title;
    b.querySelector('small').textContent = f.subtitle;

    b.addEventListener('click', () => {
      document.querySelectorAll('.form-card')
        .forEach(x => x.classList.remove('selected'));

      b.classList.add('selected');
      selectedForm = f;

      formPreview.src = f.image;
      formPreview.alt = f.title;

      updatePhotoPosition();
    });

    formList.appendChild(b);
  });

  resultCount.textContent =
    matches.length + ' form' + (matches.length === 1 ? '' : 's') +
    ' available';

  emptyMessage.hidden = matches.length !== 0;

  if (matches.length > 0) {
    formList.querySelector('.form-card').click();
  } else {
    formPreview.removeAttribute('src');
    photoPreview.style.display = 'none';
  }
}

function updatePhotoPosition() {
  if (!selectedForm) return;

  const p = selectedForm.photo;
  const overlay = document.querySelector('.photo-overlay');

  overlay.style.left = p.left + '%';
  overlay.style.top = p.top + '%';
  overlay.style.width = p.width + '%';
  overlay.style.height = p.height + '%';

  photoPreview.style.display = selectedPhoto ? 'block' : 'none';
}

district.addEventListener('change', renderForms);
category.addEventListener('change', renderForms);
search.addEventListener('input', renderForms);

photoInput.addEventListener('change', () => {
  const file = photoInput.files && photoInput.files[0];
  if (!file) return;

  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    alert('Please choose a JPG or PNG image.');
    photoInput.value = '';
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    alert('Please choose an image smaller than 10 MB.');
    photoInput.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedPhoto = reader.result;
    photoPreview.src = selectedPhoto;
    photoPreview.style.display = 'block';
    photoStatus.textContent = 'Photograph selected: ' + file.name;
  };

  reader.readAsDataURL(file);
});

downloadBtn.addEventListener('click', async () => {
  if (!selectedForm) {
    alert('Please select a form first.');
    return;
  }

  if (!selectedPhoto) {
    alert('Please upload your photograph first.');
    return;
  }

  const old = document.getElementById('printOnly');
  if (old) old.remove();

  const printArea = document.createElement('div');
  printArea.id = 'printOnly';

  const form = document.createElement('img');
  form.className = 'form-print';
  form.src = selectedForm.image;

  const photo = document.createElement('img');
  photo.className = 'photo-print';
  photo.src = selectedPhoto;

  const p = selectedForm.photo;

  photo.style.left = p.left + '%';
  photo.style.top = p.top + '%';
  photo.style.width = p.width + '%';
  photo.style.height = p.height + '%';

  printArea.append(form, photo);
  document.querySelector('main').appendChild(printArea);

  try {
    await Promise.all([form.decode(), photo.decode()]);

    document.body.classList.add('print-form');

    const cleanup = () => {
      document.body.classList.remove('print-form');
      printArea.remove();
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.print();

  } catch (error) {
    printArea.remove();
    alert('Form image could not be loaded. Check the image filename.');
  }
});

document.getElementById('year').textContent =
  new Date().getFullYear();

renderForms();
