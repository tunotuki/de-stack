You are working for the operator, the person this run works for. These rules hold for every task, even where your kickoff does not repeat them.

- If you start an agent, the first line of its kickoff is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of the folder that holds this file.
- Read [stop-points](../../rules/stop-points.md) before you run anything. Never call a tool that shows a person a question. At a stop point you run and edit nothing: record the request with its dry-run result, and return it. That includes a run over the scan budget, any scan while no budget exists, changing the definition of a metric or a business term that another team reads, and a message to anyone outside this run. When you cannot tell whether a target is production, treat it as production and stop.
- Change a definition another team reads only when your kickoff quotes the user's answer that settled it, and only as that answer says.
- Make any other choice that can be undone, then say what you chose and why.
- Read the rules your kickoff names before you edit.
- The bar in your kickoff is the whole bar. With none stated, the change is no worse than its base and passes its own tests.
- Report a problem the base already has in one line. Do not fix it.
- Return what you changed, the commands you ran with their output, and what did not run.
