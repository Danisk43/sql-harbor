
				{
					__sveltekit_13vjn03 = {
						base: new URL(".", location).pathname.slice(0, -1)
					};

					const element = document.currentScript.parentElement;

					Promise.all([
						import("./_app/immutable/entry/start.BX98kGOu.js"),
						import("./_app/immutable/entry/app.BQSpQBOJ.js")
					]).then(([kit, app]) => {
						kit.start(app, element, {
							node_ids: [0, 4],
							data: [{type:"data",data:{me:null},uses:{}},null],
							form: null,
							error: null
						});
					});
				}
			