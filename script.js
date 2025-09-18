// HTML에서 필요한 요소들을 가져옵니다.
const completeButton = document.getElementById('complete-button');
const streakCountElement = document.getElementById('streak-count');
const calendarContainer = document.getElementById('calendar-container');
const videoTitleElement = document.getElementById('video-title');
const videoLinkElement = document.getElementById('video-link');
const tomorrowUrlInput = document.getElementById('tomorrow-video-url');
const saveUrlButton = document.getElementById('save-url-button');

// 날짜 관련 유틸리티 함수
function getTodayDateString() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getYesterdayDateString() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// 로컬 스토리지에서 이전 기록을 불러옵니다.
let streakCount = 0;
let completedDates = [];
function loadData() {
    const savedStreak = localStorage.getItem('streakCount');
    const savedDates = localStorage.getItem('completedDates');

    if (savedStreak) {
        streakCount = parseInt(savedStreak, 10);
    }
    if (savedDates) {
        completedDates = JSON.parse(savedDates);
    }
}

// 데이터를 로컬 스토리지에 저장합니다.
function saveData() {
    localStorage.setItem('streakCount', streakCount);
    localStorage.setItem('completedDates', JSON.stringify(completedDates));
}

// 캘린더를 그리는 함수
function renderCalendar() {
    calendarContainer.innerHTML = '';
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const numDays = lastDay.getDate();
    
    let table = '<table><thead><tr><th>일</th><th>월</th><th>화</th><th>수</th><th>목</th><th>금</th><th>토</th></tr></thead><tbody><tr>';
    let dayOfWeek = firstDay.getDay();

    for (let i = 0; i < dayOfWeek; i++) {
        table += '<td></td>';
    }

    for (let day = 1; day <= numDays; day++) {
        if (dayOfWeek === 7) {
            table += '</tr><tr>';
            dayOfWeek = 0;
        }

        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isCompleted = completedDates.includes(dateString);
        
        const cellClass = isCompleted ? 'completed' : '';
        table += `<td class="${cellClass}">${day}</td>`;
        dayOfWeek++;
    }

    table += '</tr></tbody></table>';
    calendarContainer.innerHTML = table;

    const completedCells = document.querySelectorAll('.completed');
    completedCells.forEach(cell => {
        cell.style.backgroundColor = '#d4edda';
        cell.style.fontWeight = 'bold';
    });
}

// '완료' 버튼을 눌렀을 때 실행될 함수
function handleComplete() {
    const todayDateString = getTodayDateString();
    const todayIndex = completedDates.indexOf(todayDateString);

    if (todayIndex > -1) {
        // 이미 완료 상태이면 취소합니다.
        const confirmCancel = confirm("오늘 운동 완료 기록을 취소하시겠어요?");
        if (confirmCancel) {
            completedDates.splice(todayIndex, 1); // 배열에서 오늘 날짜 제거
            streakCount = 0; // 연속 기록 초기화
            streakCountElement.textContent = streakCount;
            renderCalendar();
            saveData();
            alert("오늘 운동 기록이 취소되었습니다.");
        }
    } else {
        // 완료 상태가 아니면 기록합니다.
        const yesterdayDateString = getYesterdayDateString();
        
        if (completedDates.includes(yesterdayDateString)) {
            streakCount++;
        } else {
            streakCount = 1;
        }

        completedDates.push(todayDateString);
        streakCountElement.textContent = streakCount;
        renderCalendar();
        saveData();
        
        alert("오늘 운동 완료! 멋져요!");
    }
}

// '저장' 버튼을 눌렀을 때 실행될 함수
function handleSaveUrl() {
    const tomorrowUrl = tomorrowUrlInput.value;
    if (tomorrowUrl) {
        localStorage.setItem('tomorrowVideoUrl', tomorrowUrl);
        localStorage.setItem('tomorrowVideoDate', getTodayDateString());
        alert("내일의 운동 주소가 저장되었습니다!");
    } else {
        alert("주소를 입력해 주세요.");
    }
}

// 오늘의 운동 정보를 업데이트하는 함수
async function updateTodayVideo() {
    const todayUrl = localStorage.getItem('todayVideoUrl');
    const tomorrowUrl = localStorage.getItem('tomorrowVideoUrl');
    const tomorrowDate = localStorage.getItem('tomorrowVideoDate');

    if (tomorrowUrl && tomorrowDate && tomorrowDate !== getTodayDateString()) {
        localStorage.setItem('todayVideoUrl', tomorrowUrl);
        localStorage.removeItem('tomorrowVideoUrl');
        localStorage.removeItem('tomorrowVideoDate');
        alert('내일의 운동이 오늘의 운동으로 업데이트되었습니다!');
    } else if (!todayUrl) {
        // 처음 접속 시 기본 영상 설정
        localStorage.setItem('todayVideoUrl', 'https://www.youtube.com/watch?v=your-youtube-video-id');
    }

    const currentUrl = localStorage.getItem('todayVideoUrl');
    
    const urlText = currentUrl || '아직 오늘의 운동이 없어요!';
    videoLinkElement.href = urlText;
    videoTitleElement.textContent = urlText;
}


// 페이지가 로드될 때 실행
window.onload = function() {
    loadData();
    updateTodayVideo();
    streakCountElement.textContent = streakCount;
    renderCalendar();
    completeButton.addEventListener('click', handleComplete);
    saveUrlButton.addEventListener('click', handleSaveUrl);
};