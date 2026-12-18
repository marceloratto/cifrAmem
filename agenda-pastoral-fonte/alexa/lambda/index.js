// Entrada para o AWS Lambda (gatilho "Alexa Skills Kit", que já confere a origem e o Skill ID).
// A lógica fica em skill.js; a versão para a Supabase é gerada por alexa/gerar-supabase.js.
'use strict';
const { responder } = require('./skill');
exports.handler = async (evento) => responder(evento);
