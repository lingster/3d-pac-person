<section class="how" id="how">
	<h2 class="section-title">How to play</h2>

	<div class="cols">
		<div class="keys">
			<div class="row">
				<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
				<span>fly</span>
			</div>
			<div class="row">
				<kbd>MOUSE</kbd>
				<span>aim — click the arena to lock the pointer</span>
			</div>
			<div class="row">
				<kbd>SPACE</kbd>
				<span>climb</span>
			</div>
			<div class="row">
				<kbd>SHIFT</kbd>
				<span>dive</span>
			</div>
			<div class="row">
				<kbd>P</kbd>
				<span>pause</span>
			</div>
		</div>

		<ol class="goals">
			<li>
				Fly the arena and eat <b class="y">every glowing pill</b> — clear the field and the
				next wave drops in.
			</li>
			<li>
				You have <b class="y">3 lives</b>. One touch from a ghost costs a life; lose them all
				and it's game over.
			</li>
			<li>Each wave the ghosts get <b class="c">faster</b> and hungrier. Keep moving.</li>
			<li>
				Grab a pulsing <b class="v">star</b>: every ghost flashes blue and flees for 10
				seconds. Eat them in a row for a 100 → 200 → 400 → 800 combo.
			</li>
			<li>Your high score is saved in the browser. Beat it.</li>
		</ol>
	</div>
</section>

<style>
	.how {
		padding: 30px 0 110px;
	}

	.cols {
		display: grid;
		grid-template-columns: 0.9fr 1.1fr;
		gap: 26px;
		margin-top: 38px;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 11px 14px;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 10px;
	}

	.row + .row {
		margin-top: 10px;
	}

	.row span {
		color: var(--muted);
		font-size: 13px;
		letter-spacing: 0.04em;
	}

	kbd {
		font: inherit;
		font-size: 12px;
		letter-spacing: 0.08em;
		color: var(--yellow);
		min-width: 36px;
		text-align: center;
		padding: 6px 10px;
		border-radius: 7px;
		background: #0d1330;
		border: 1px solid #2c3768;
		border-bottom: 3px solid #2c3768;
	}

	.goals {
		list-style: none;
		margin: 0;
		padding: 0;
		counter-reset: goal;
	}

	.goals li {
		position: relative;
		margin: 0 0 10px;
		padding: 11px 16px 11px 52px;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 10px;
		color: var(--muted);
		font-size: 13.5px;
		line-height: 1.6;
	}

	.goals li::before {
		counter-increment: goal;
		content: counter(goal, decimal-leading-zero);
		position: absolute;
		left: 16px;
		top: 11px;
		color: var(--cyan);
		font-size: 13px;
		letter-spacing: 0.1em;
	}

	.goals b {
		font-weight: 400;
	}

	.goals .y {
		color: var(--yellow);
	}

	.goals .c {
		color: var(--cyan);
	}

	.goals .v {
		color: var(--purple);
	}

	@media (max-width: 780px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>
