// 初期化 jsPsych
const jsPsych = initJsPsych({
    on_finish: function() {
        try {
            console.log("実験が終了しました。on_finish関数が開始されました。");

            const all_data = jsPsych.data.get();
            const participant_id = all_data.values()[0].participant_id;
            const condition = all_data.values()[0].condition;
            console.log(`参加者ID (${participant_id}) と条件 (${condition}) を取得しました。`);

            const date = new Date();
            const timestamp = `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}`;
            const filename = `data_${participant_id}_${condition}_${timestamp}.csv`;
            
            all_data.localSave('csv', filename);
            console.log(`データがファイル (${filename}) として保存されました。`);

            const experiment_trials = all_data.filter({phase: 'experiment'}).filter(trial => trial.hasOwnProperty('outcome'));
            const successful_trials = experiment_trials.filter({outcome: 'success'});
            
            const total_trials = experiment_trials.count();
            const success_count = successful_trials.count();
            const success_rate = total_trials > 0 ? Math.round((success_count / total_trials) * 100) : 0;
            console.log(`成功率が計算されました: ${success_rate}% (成功試行: ${success_count} / 総試行: ${total_trials})`);

            const end_screen_html = `
                <div style="display: flex; justify-content: center; align-items: center; height: 100vh;">
                    <div style="width: 800px; text-align: center; font-size: 24px; line-height: 1.6; color: #333;">
                        <p>実験は終了です。</p>
                        <p>ご協力ありがとうございました。</p>
                        <br>
                        <p>あなたの本番実験での試行成功率は...</p>
                        <p style="font-size: 48px; color: #28a745; margin: 10px 0;"><b>約 ${success_rate}%</b></p>
                        <p style="font-size: 16px; color: #6c757d;">(データファイル (${filename}) は自動的にダウンロードされました)</p>
                    </div>
                </div>
            `;
            
            // ★★★ 核心的な修正点：ページのbody全体に書き込む ★★★
            document.body.innerHTML = end_screen_html;
            console.log("最終画面が表示されました。これで全て正常に完了しました。");

        } catch (error) {
            console.error("on_finish関数でエラーが発生しました:", error);
            // フォールバックのエラーも修正
            jsPsych.data.displayData('csv');
        }
    }
});

const timeline = [];
// (ファイルの残りの部分は、前回のバージョンと全く同じです)
const participant_id = prompt("参加者IDを入力してください：", "P01");
const condition_options = ['control', 'skill_focus', 'distraction'];
const condition = prompt(`実験条件を入力してください (${condition_options.join('/')}):`, "skill_focus");
jsPsych.data.addProperties({ participant_id: participant_id, condition: condition });
const stimulus_html = `<div class="experiment-container"><div id="dot-up" class="target-dot" data-target-id="up"></div><div id="dot-right" class="target-dot" data-target-id="right"></div><div id="dot-down" class="target-dot" data-target-id="down"></div><div id="dot-left" class="target-dot" data-target-id="left"></div></div>`;
const instructions_control = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>実験へようこそ。</p><p>あなたの課題は、50回の「成功試行」を完了することです。</p><p>一つの成功した試行とは、「上→下→左→右」の順で円を連続で正しくクリックすることです。</p><p><b>重要：</b>もし途中でクリックを間違えた場合、その試行は失敗となります。失敗後、新しい試行は必ず「上」をクリックして開始してください。在您点击「上」之前，其他的点击将被忽略。</p><p style='color: #888; font-size: 14px;'>（テスト用に、キーボードの「F」キーを押すと現在の試行を強制的にスキップできます。）</p>` };
const instructions_skill_focus = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>実験へようこそ。</p><p>あなたの課題は、50回の「成功試行」を完了することです。一つの成功した試行とは、「上→下→左→右」の順で円を連続で正しくクリックすることです。</p><p><b>重要：</b>もし途中でクリックを間違えた場合、その試行は失敗となります。失敗後、新しい試行は必ず「上」をクリックして開始してください。在您点击「上」之前，其他的点击将被忽略。</p><p>クリックすると同時に、【必ず】マウスの軌跡を頭の中で明確に思い描き、向かい合う二つの三角形を描いていると想像してください。</p><p style='color: #888; font-size: 14px;'>（テスト用に、キーボードの「F」キーを押すと現在の試行を強制的にスキップできます。）</p>` };
const instructions_distraction = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>実験へようこそ。</p><p>あなたの課題は、50回の「成功試行」を完了することです。一つの成功した試行とは、「上→下→左→右」の順で円を連続で正しくクリックすることです。</p><p><b>重要：</b>もし途中でクリックを間違えた場合、その試行は失敗となります。失敗後、新しい試行は必ず「上」をクリックして開始してください。在您点击「上」之前，其他的点击将被忽略。</p><p>クリックすると同時に、【必ず】頭の中でT字型のテトリスブロックを想像し、それを右に絶えず回転させ続けてください。</p><p style='color: #888; font-size: 14px;'>（テスト用に、キーボードの「F」キーを押すと現在の試行を強制的にスキップできます。）</p>` };
const skip_practice_prompt = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>練習セッションを開始しますか？</p><p style="font-size: 24px; color: green;">【P】キーを押して練習を開始します。</p><p style="font-size: 24px; color: #cc5500;">【S】キーを押して練習をスキップします。</p>`, choices: ['p', 's'], prompt: '<p><em>(P = Practice, S = Skip)</em></p>' };
const click_trial = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: stimulus_html,
    choices: "NO_KEYS",
    trial_duration: null,
    on_load: function() {
        const target_sequence = ['up', 'down', 'left', 'right'];
        let click_count = 0; let response_sequence = []; let state = 'waiting_for_up';
        const dots = document.querySelectorAll('.target-dot');
        const clickHandler = (e) => {
            const clicked_target_id = e.target.getAttribute('data-target-id');
            if (state === 'waiting_for_up') {
                if (clicked_target_id === 'up') {
                    state = 'in_sequence'; response_sequence.push(clicked_target_id); click_count = 1;
                } else { return; }
            } else if (state === 'in_sequence') {
                response_sequence.push(clicked_target_id);
                const is_correct = (clicked_target_id === target_sequence[click_count]);
                if (is_correct) {
                    click_count++;
                    if (click_count >= 4) { cleanupAndFinish({ outcome: 'success', sequence: response_sequence.join('-') }); }
                } else { cleanupAndFinish({ outcome: 'failure', sequence: response_sequence.join('-') }); }
            }
        };
        const keydownHandler = (e) => {
            if (e.key.toLowerCase() === 'f') { cleanupAndFinish({ outcome: 'forced_skip', sequence: 'F_KEY' }); }
        };
        const cleanupAndFinish = (data_to_write) => {
            document.removeEventListener('keydown', keydownHandler);
            dots.forEach(dot => dot.removeEventListener('click', clickHandler));
            jsPsych.data.write(data_to_write);
            jsPsych.finishTrial();
        };
        dots.forEach(dot => dot.addEventListener('click', clickHandler));
        document.addEventListener('keydown', keydownHandler);
    }
};
if (condition === 'control') { timeline.push(instructions_control); } else if (condition === 'skill_focus') { timeline.push(instructions_skill_focus); } else if (condition === 'distraction') { timeline.push(instructions_distraction); }
timeline.push(skip_practice_prompt);
const practice_loop = { timeline: [click_trial], repetitions: 50, data: { phase: 'practice' } };
const formal_start_prompt = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>次に本番の実験を行います。ルールは同じです。</p><p>準備ができたら、【スペースキー】を押して開始してください。</p>` };
const practice_block = { timeline: [practice_loop, formal_start_prompt], conditional_function: function() { const data = jsPsych.data.getLastTrialData().values()[0]; return !(data && data.response === 's'); } };
timeline.push(practice_block);
const experiment_loop = { timeline: [click_trial], repetitions: 50, data: { phase: 'experiment' } };
const direct_to_formal_prompt = { type: jsPsychHtmlKeyboardResponse, stimulus: `<p>練習をスキップしました。</p><p>本番の実験を開始します。準備ができたら、【スペースキー】を押して開始してください。</p>`, conditional_function: function() { const data = jsPsych.data.getLastTrialData().values()[0]; return data && data.response === 's'; } };
timeline.push(direct_to_formal_prompt);
timeline.push(experiment_loop);
jsPsych.run(timeline);