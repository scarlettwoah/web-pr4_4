document.addEventListener('DOMContentLoaded', () => {
    const btnOpenModal = document.querySelector('#btnOpenModal');
    const modalBlock = document.querySelector('#modalBlock');
    const closeModal = document.querySelector('#closeModal');
    const questionTitle = document.querySelector('#question');
    const formAnswers = document.querySelector('#formAnswers');
    const prevButton = document.querySelector('#prev');
    const nextButton = document.querySelector('#next');
    const sendButton = document.querySelector('#send');

    const getData = () => {
        questionTitle.textContent = '';
        formAnswers.textContent = 'LOAD';
        prevButton.classList.add('d-none');
        nextButton.classList.add('d-none');
        sendButton.classList.add('d-none');

        setTimeout(() => {
            fetch('https://burger-quiz-93733-default-rtdb.europe-west1.firebasedatabase.app/.json')
                .then((res) => res.json())
                .then((obj) => playTest(obj.questions))
                .catch((err) => {
                    formAnswers.textContent = 'Помилка завантаження даних!';
                    console.error(err);
                });
        }, 1000);
    };

    const playTest = (questions) => {
        const finalAnswers = [];
        let numberQuestion = 0;

        const renderAnswers = (index) => {
            questions[index].answers.forEach((answer, i) => {
                const answerItem = document.createElement('div');
                answerItem.classList.add('answers-item', 'd-flex', 'justify-content-center');
                answerItem.innerHTML = `
                    <div class="answers-item d-flex flex-column">
                        <input type="${questions[index].type}" id="answerItem${i}" name="answer" class="d-none" value="${answer.title}">
                        <label for="answerItem${i}" class="d-flex flex-column justify-content-around">
                            <img class="answerImg" src="${answer.url}" alt="${answer.title}">
                            <span>${answer.title}</span>
                        </label>
                    </div>
                `;
                formAnswers.appendChild(answerItem);
            });
        };

        const renderQuestions = (indexQuestion) => {
            formAnswers.innerHTML = '';

            switch (true) {
                case numberQuestion === 0:
                    questionTitle.textContent = questions[indexQuestion].question;
                    renderAnswers(indexQuestion);
                    prevButton.classList.add('d-none');
                    nextButton.classList.remove('d-none');
                    sendButton.classList.add('d-none');
                    break;

                case numberQuestion > 0 && numberQuestion <= questions.length - 1:
                    questionTitle.textContent = questions[indexQuestion].question;
                    renderAnswers(indexQuestion);
                    prevButton.classList.remove('d-none');
                    nextButton.classList.remove('d-none');
                    sendButton.classList.add('d-none');
                    break;

                case numberQuestion === questions.length:
                    questionTitle.textContent = '';
                    nextButton.classList.add('d-none');
                    prevButton.classList.add('d-none');
                    sendButton.classList.remove('d-none');
                    formAnswers.innerHTML = `
                        <div class="form-group">
                            <label for="numberPhone">Введіть свій номер телефону:</label>
                            <input type="phone" class="form-control" id="numberPhone" />
                        </div>
                    `;
                    break;

                case numberQuestion === questions.length + 1:
                    questionTitle.textContent = '';
                    formAnswers.textContent = "Дякуємо за пройдений тест! Наш менеджер скоро зв'яжеться з вами.";
                    sendButton.classList.add('d-none');
                    setTimeout(() => {
                        modalBlock.classList.remove('d-block');
                    }, 2000);
                    break;
            }
        };

        renderQuestions(numberQuestion);

        const checkAnswer = () => {
            const obj = {};
            const inputs = [...formAnswers.elements].filter((input) => input.checked || input.id === 'numberPhone');

            inputs.forEach((input, index) => {
                if (numberQuestion >= 0 && numberQuestion <= questions.length - 1) {
                    obj[`${index}_${questions[numberQuestion].question}`] = input.value;
                }

                if (numberQuestion === questions.length) {
                    obj['Номер телефона'] = input.value;
                }
            });

            finalAnswers.push(obj);
        };

        nextButton.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);
        };

        prevButton.onclick = () => {
            if (numberQuestion > 0) {
                finalAnswers.pop();
                numberQuestion--;
                renderQuestions(numberQuestion);
            }
        };

        const sendAnswers = (data) => {
            fetch('https://burger-quiz-93733-default-rtdb.europe-west1.firebasedatabase.app/answers.json', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            })
                .then((res) => res.json())
                .then((result) => console.log('Збережено у Firebase:', result))
                .catch((err) => console.error(err));
        };

        sendButton.onclick = () => {
            checkAnswer();
            numberQuestion++;
            renderQuestions(numberQuestion);
            console.log(finalAnswers);
            sendAnswers(finalAnswers);
        };
    };

    btnOpenModal.addEventListener('click', () => {
        modalBlock.classList.add('d-block');
        getData();
    });

    closeModal.addEventListener('click', () => {
        modalBlock.classList.remove('d-block');
    });
});
