// ==UserScript==
// @name         Ciplex — Anamnese Clínica Estruturada
// @namespace    https://github.com/gcgvet
// @version      1.0.0
// @description  Formulário clínico interativo para o modelo 1771 do Ciplex
// @author       gcgvet
// @match        https://ciplexsistemas.com/sistema/*
// @run-at       document-start
// @noframes
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/gcgvet/ciplex-anamnese-clinica/main/ciplex-anamnese-clinica.user.js
// @downloadURL  https://raw.githubusercontent.com/gcgvet/ciplex-anamnese-clinica/main/ciplex-anamnese-clinica.user.js
// ==/UserScript==

(function () {
  "use strict";

  const MODELOS_ESTRUTURADOS = new Set(["1771"]);
  const MARCADOR = "data-agora-anamnese";
  const VERSAO_SCHEMA = 1;
  const ROOT_ID = "agora-anamnese-estruturada";
  const DRAFT_PREFIX = "agora-anamnese-rascunho-v1:";
  const PAGE = typeof unsafeWindow === "object" ? unsafeWindow : window;

  /* O HTML clínico original é incorporado automaticamente neste ponto. */
  const TEMPLATE_HTML = String.raw`<!DOCTYPE html><html><head></head><body>
<div style="width: 100%; max-width: 980px; margin: 0 auto; background: #fff; border-radius: 12px; color: #19342e; font: 14px/1.4 Arial,sans-serif; box-sizing: border-box;">
<div style="padding-bottom: 9px; margin-bottom: 13px; border-bottom: 2px solid #052d25;">
<h1 style="margin: 0; color: #052d25; font: 700 26px/1.2 Georgia,serif;">Ficha de Anamnese Cl&iacute;nica</h1>
<div style="margin-top: 3px; color: #8b9692; font-size: 12px;">Motivo &rarr; exame &rarr; hist&oacute;rico &rarr; sistemas &rarr; fechamento</div>
</div>
<form style="margin: 0;"><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">1. Motivo da consulta</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Registre o motivo da consulta e os principais sinais relatados. Informe quando come&ccedil;aram e, se houver, medicamentos, exames ou atendimentos pr&eacute;vios.</p>
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Queixa principal:</strong>
<div id="queixa" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 92px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">In&iacute;cio dos sinais:</strong>
<div id="inicio" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Evolu&ccedil;&atilde;o da queixa:</strong><select id="evolucao" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="evolucao">
<option value="">Selecione...</option>
<option value="Est&aacute;vel">Est&aacute;vel</option>
<option value="Progressiva">Progressiva</option>
<option value="Intermitente">Intermitente</option>
<option value="Em melhora">Em melhora</option>
<option value="Em piora">Em piora</option>
<option value="N&atilde;o sabe informar">N&atilde;o sabe informar</option>
</select></div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Interven&ccedil;&otilde;es pr&eacute;vias:</strong>
<div id="intervencoes" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
</fieldset><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">2. Anamnese geral</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Selecione as op&ccedil;&otilde;es e/ou descreva ao lado. Nos detalhes, registre in&iacute;cio e dura&ccedil;&atilde;o, frequ&ecirc;ncia, intensidade, padr&atilde;o, volume ou aspecto, rela&ccedil;&atilde;o com a alimenta&ccedil;&atilde;o, mudan&ccedil;as recentes e contexto quando aplic&aacute;vel.</p>
<div style="width: 100%; overflow: hidden; border: 1px solid #e1e7e4; border-radius: 9px; background: #fff; box-sizing: border-box;">
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Apetite:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="apetite">
<option value="">Selecione...</option>
<option value="Normal">Normal</option>
<option value="Hiporexia">Hiporexia</option>
<option value="Anorexia">Anorexia</option>
<option value="Polifagia">Polifagia</option>
<option value="N&atilde;o observado">N&atilde;o observado</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="apetite_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Ingest&atilde;o h&iacute;drica:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="ingestao_hidrica">
<option value="">Selecione...</option>
<option value="Normal">Normal</option>
<option value="Aumentada">Aumentada</option>
<option value="Reduzida">Reduzida</option>
<option value="N&atilde;o observada">N&atilde;o observada</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="ingestao_hidrica_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Urina:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="urina">
<option value="">Selecione...</option>
<option value="Sem altera&ccedil;&otilde;es relatadas">Sem altera&ccedil;&otilde;es relatadas</option>
<option value="Poli&uacute;ria">Poli&uacute;ria</option>
<option value="Olig&uacute;ria">Olig&uacute;ria</option>
<option value="An&uacute;ria">An&uacute;ria</option>
<option value="Polaci&uacute;ria">Polaci&uacute;ria</option>
<option value="Dis&uacute;ria/Estrang&uacute;ria">Dis&uacute;ria/Estrang&uacute;ria</option>
<option value="Hemat&uacute;ria">Hemat&uacute;ria</option>
<option value="N&atilde;o observada">N&atilde;o observada</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="urina_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Fezes:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="fezes">
<option value="">Selecione...</option>
<option value="Sem altera&ccedil;&otilde;es relatadas">Sem altera&ccedil;&otilde;es relatadas</option>
<option value="Diarreia">Diarreia</option>
<option value="Constipa&ccedil;&atilde;o">Constipa&ccedil;&atilde;o</option>
<option value="Hematoquezia">Hematoquezia</option>
<option value="Melena">Melena</option>
<option value="N&atilde;o observadas">N&atilde;o observadas</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="fezes_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">V&ocirc;mito/regurgita&ccedil;&atilde;o:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="vomito_regurgitacao">
<option value="">Selecione...</option>
<option value="Ausente">Ausente</option>
<option value="V&ocirc;mito">V&ocirc;mito</option>
<option value="Regurgita&ccedil;&atilde;o">Regurgita&ccedil;&atilde;o</option>
<option value="N&atilde;o sabe diferenciar">N&atilde;o sabe diferenciar</option>
<option value="N&atilde;o observado">N&atilde;o observado</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="vomito_regurgitacao_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Atividade/comportamento:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="atividade_comportamento">
<option value="">Selecione...</option>
<option value="Habitual">Habitual</option>
<option value="Apatia">Apatia</option>
<option value="Prostra&ccedil;&atilde;o">Prostra&ccedil;&atilde;o</option>
<option value="Inquieta&ccedil;&atilde;o">Inquieta&ccedil;&atilde;o</option>
<option value="Isolamento">Isolamento</option>
<option value="Agressividade">Agressividade</option>
<option value="N&atilde;o observado">N&atilde;o observado</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="atividade_comportamento_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<p style="margin: 10px 0 6px; color: #61706b; font-size: 12px; font-style: italic; line-height: 1.35;">Quando o respons&aacute;vel souber, registre o protocolo vacinal, o verm&iacute;fugo e o produto utilizado contra ectoparasitas.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; margin: 12px 0;">
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Vacina&ccedil;&atilde;o:</strong><select id="vacinacao" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="vacinacao">
<option value="">Selecione...</option>
<option value="Atualizada">Atualizada</option>
<option value="Atrasada">Atrasada</option>
<option value="Incompleta">Incompleta</option>
<option value="N&atilde;o vacinado">N&atilde;o vacinado</option>
<option value="Desconhecida">Desconhecida</option>
</select>
<div style="margin-top: 7px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Informar protocolo vacinal?</strong></small>
<div id="vacinacao_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
<small style="display: block; margin: 0; color: #a45f63; font-size: 11px; font-style: italic; line-height: 1.35;">Se a preven&ccedil;&atilde;o n&atilde;o for ideal, revise os sinais e veja a necessidade de investigar doen&ccedil;as infecciosas.</small></div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Vermifuga&ccedil;&atilde;o:</strong><select id="vermifugacao" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="vermifugacao">
<option value="">Selecione...</option>
<option value="Atualizada">Atualizada</option>
<option value="Atrasada">Atrasada</option>
<option value="Desconhecida">Desconhecida</option>
</select>
<div style="margin-top: 7px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Informar verm&iacute;fugo ou protocolo?</strong></small>
<div id="vermifugacao_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Preven&ccedil;&atilde;o de ectoparasitas:</strong><select id="ectoparasitas" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="ectoparasitas">
<option value="">Selecione...</option>
<option value="Atualizada">Atualizada</option>
<option value="Atrasada">Atrasada</option>
<option value="N&atilde;o realizada">N&atilde;o realizada</option>
<option value="Desconhecida">Desconhecida</option>
</select>
<div style="margin-top: 7px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Informar produto utilizado?</strong></small>
<div id="ectoparasitas_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
</div>
<p style="margin: 2px 0 6px; color: #61706b; font-size: 12px; font-style: italic; line-height: 1.35;">Quando houver, detalhe sa&iacute;das ou fugas, conviv&ecirc;ncia com outros animais e medicamentos de uso cont&iacute;nuo.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; margin-bottom: 12px;">
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">Acesso &agrave; rua?</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="acesso_rua" type="radio" value="Sim" /> Sim</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="acesso_rua" type="radio" value="N&atilde;o" /> N&atilde;o</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="acesso_rua" type="radio" value="N&atilde;o sabe" /> N&atilde;o sabe</label></div>
<div style="margin-top: 6px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Registrar eventos do acesso?</strong></small>
<div id="acesso_rua_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">Contato com outros animais?</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="contato_animais" type="radio" value="Sim" /> Sim</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="contato_animais" type="radio" value="N&atilde;o" /> N&atilde;o</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="contato_animais" type="radio" value="N&atilde;o sabe" /> N&atilde;o sabe</label></div>
<div style="margin-top: 6px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Registrar detalhes do conv&iacute;vio?</strong></small>
<div id="contato_animais_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">Uso cont&iacute;nuo de medica&ccedil;&atilde;o?</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="uso_continuo" type="radio" value="Sim" /> Sim</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="uso_continuo" type="radio" value="N&atilde;o" /> N&atilde;o</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="uso_continuo" type="radio" value="N&atilde;o sabe" /> N&atilde;o sabe</label></div>
<div style="margin-top: 6px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Registrar medicamentos em uso?</strong></small>
<div id="uso_continuo_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
</div>
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Hist&oacute;rico relevante:</strong><small style="display: block; margin: 0 0 4px; color: #7d8984; font-size: 11px; font-style: italic; line-height: 1.35;">Dieta, ambiente, doen&ccedil;as pr&eacute;vias, alergias e outros antecedentes relevantes.</small>
<div id="historico-relevante" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
<small style="display: block; margin: 0; color: #7d8984; font-style: italic;">Se gato, confirmar se j&aacute; foi testado para FIV/FeLV e registrar a resposta no "Hist&oacute;rico relevante" acima.</small></div>
</fieldset><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">3. Exame f&iacute;sico</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Registre os valores obtidos e descreva responsividade, localiza&ccedil;&atilde;o, intensidade e caracter&iacute;sticas dos achados quando aplic&aacute;vel.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Peso:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="peso" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="Valores acima de 100 kg devem ser conferidos." max="100" name="peso" step="0.01" type="number" placeholder="Ex.: 12,4" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">kg</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Temperatura:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="temperatura" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="Valores acima de 50 &deg;C devem ser conferidos." max="50" name="temperatura" step="0.1" type="number" placeholder="Ex.: 38,6" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">&deg;C</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Frequ&ecirc;ncia card&iacute;aca:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="fc" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="Valores acima de 300 bpm devem ser conferidos." max="300" name="fc" step="1" type="number" placeholder="Ex.: 120" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">bpm</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Frequ&ecirc;ncia respirat&oacute;ria:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="fr" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="Valores acima de 200 mpm devem ser conferidos." max="200" name="fr" step="1" type="number" placeholder="Ex.: 28" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">mpm</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">TPC:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="tpc" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="Valores num&eacute;ricos acima de 10 segundos devem ser conferidos." name="tpc" pattern="(?:10(?:[.,]0+)?|[0-9](?:[.,][0-9]+)?|.*[^0-9.,\s].*)" type="text" placeholder="Ex.: 2" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">s</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Escore corporal:</strong>
<div style="display: flex; overflow: hidden; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc;"><input id="escore" style="flex: 1; min-width: 0; width: 100%; padding: 8px; border: 0; background: #fcfdfc; font: inherit; box-sizing: border-box;" title="O escore corporal deve estar entre 1 e 9." max="9" min="1" name="escore_corporal" step="1" type="number" placeholder="Ex.: 5" /><span style="display: flex; flex: 0 0 42px; align-items: center; justify-content: center; border-left: 1px solid #d8dfdc; background: #f0f4f2; font-size: 12px; font-weight: bold;">/ 9</span></div>
</div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Hidrata&ccedil;&atilde;o:</strong><select id="hidratacao" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="hidratacao">
<option value="">Selecione...</option>
<option value="Sem desidrata&ccedil;&atilde;o aparente">Sem desidrata&ccedil;&atilde;o aparente</option>
<option value="At&eacute; 5%">At&eacute; 5%</option>
<option value="6&ndash;8%">6&ndash;8%</option>
<option value="9&ndash;10%">9&ndash;10%</option>
<option value="Acima de 10%">Acima de 10%</option>
<option value="N&atilde;o avaliada">N&atilde;o avaliada</option>
</select></div>
</div>
<div style="flex: 1 0 155px; min-width: 155px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Dor:</strong><select id="dor" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="dor">
<option value="">Selecione...</option>
<option value="N&atilde;o evidente">N&atilde;o evidente</option>
<option value="Leve">Leve</option>
<option value="Moderada">Moderada</option>
<option value="Intensa">Intensa</option>
<option value="N&atilde;o avaliada">N&atilde;o avaliada</option>
</select></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; margin: 3px 0 12px;">
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">N&iacute;vel de consci&ecirc;ncia:</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="consciencia" type="radio" value="Alerta" /> Alerta</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="consciencia" type="radio" value="Deprimido" /> Deprimido</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="consciencia" type="radio" value="Pouco responsivo" /> Pouco responsivo</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="consciencia" type="radio" value="Comatoso" /> Comatoso</label></div>
<div style="margin-top: 5px; padding-top: 7px; border-top: 1px solid #d8dfdc;"><small style="display: block;"><strong>Quer detalhar melhor?</strong></small><small style="display: block; margin: 0 0 4px; color: #7d8984; font-size: 11px; font-style: italic; line-height: 1.35;">Descreva responsividade, intera&ccedil;&atilde;o, postura ou outras altera&ccedil;&otilde;es.</small>
<div id="consciencia_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 40px; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">Colora&ccedil;&atilde;o das mucosas:</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="mucosas" type="radio" value="Normocoradas" /> Normocoradas</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="mucosas" type="radio" value="P&aacute;lidas" /> P&aacute;lidas</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="mucosas" type="radio" value="Hiper&ecirc;micas" /> Hiper&ecirc;micas</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="mucosas" type="radio" value="Ict&eacute;ricas" /> Ict&eacute;ricas</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="mucosas" type="radio" value="Cian&oacute;ticas" /> Cian&oacute;ticas</label></div>
</div>
</div>
<div style="flex: 1 0 210px; min-width: 210px;">
<div style="padding: 11px; border: 1px solid #e1e7e4; border-radius: 9px; background: #f6f8f7;"><strong style="display: block; margin-bottom: 7px; color: #052d25;">Linfonodos:</strong>
<div><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="linfonodos" type="radio" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="linfonodos" type="radio" value="Reativos" /> Reativos</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="linfonodos" type="radio" value="Assim&eacute;tricos" /> Assim&eacute;tricos</label><label style="display: inline-flex; margin: 0 12px 6px 0; align-items: center;"><input style="margin: 0 6px 0 0;" name="linfonodos" type="radio" value="Dolorosos" /> Dolorosos</label></div>
</div>
</div>
</div>
<div style="width: 100%; overflow: hidden; border: 1px solid #e1e7e4; border-radius: 9px; background: #fff; box-sizing: border-box;">
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Ausculta card&iacute;aca:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="ausculta_cardiaca_status">
<option value="">Selecione...</option>
<option value="Sem altera&ccedil;&otilde;es">Sem altera&ccedil;&otilde;es</option>
<option value="Com altera&ccedil;&atilde;o">Com altera&ccedil;&atilde;o</option>
<option value="N&atilde;o realizada">N&atilde;o realizada</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="ausculta_cardiaca_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Ausculta pulmonar:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="ausculta_pulmonar_status">
<option value="">Selecione...</option>
<option value="Sem altera&ccedil;&otilde;es">Sem altera&ccedil;&otilde;es</option>
<option value="Com altera&ccedil;&atilde;o">Com altera&ccedil;&atilde;o</option>
<option value="N&atilde;o realizada">N&atilde;o realizada</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="ausculta_pulmonar_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; padding: 6px; border-bottom: 1px solid #e1e7e4;">
<div style="display: flex; flex: 1 0 145px; min-width: 145px; align-items: center; padding: 6px 8px; background: #f6f8f7; border-radius: 6px; font-weight: bold; color: #052d25;">Palpa&ccedil;&atilde;o abdominal:</div>
<div style="flex: 1 0 150px; min-width: 150px;"><select style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="palpacao_abdominal_status">
<option value="">Selecione...</option>
<option value="Sem altera&ccedil;&otilde;es">Sem altera&ccedil;&otilde;es</option>
<option value="Com altera&ccedil;&atilde;o">Com altera&ccedil;&atilde;o</option>
<option value="N&atilde;o realizada">N&atilde;o realizada</option>
</select></div>
<div style="flex: 2 1 230px; min-width: 230px;">
<div id="palpacao_abdominal_detalhe" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="margin: 0 0 12px; margin-top: 14px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Outros achados do exame f&iacute;sico:</strong><small style="display: block; margin: 0 0 4px; color: #7d8984; font-size: 11px; font-style: italic; line-height: 1.35;">Registre apenas achados que n&atilde;o tenham sido contemplados nos campos anteriores.</small>
<div id="outros-achados" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</fieldset><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">4. Revis&atilde;o dos sistemas</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Os checkboxes funcionam como atalhos; caso nenhuma op&ccedil;&atilde;o corresponda, descreva ao lado. Nas observa&ccedil;&otilde;es, registre in&iacute;cio, frequ&ecirc;ncia, dura&ccedil;&atilde;o, localiza&ccedil;&atilde;o, intensidade e contexto.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Respirat&oacute;rio:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Tosse" /> Tosse</label><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Espirros" /> Espirros</label><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Secre&ccedil;&atilde;o nasal" /> Secre&ccedil;&atilde;o nasal</label><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Dispneia" /> Dispneia</label><label style="display: block; margin-bottom: 5px;"><input name="respiratorio[]" type="checkbox" value="Taquipneia" /> Taquipneia</label></div>
<div id="respiratorio_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Cardiovascular:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="Cansa&ccedil;o" /> Cansa&ccedil;o</label><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="Intoler&acirc;ncia ao exerc&iacute;cio" /> Intoler&acirc;ncia ao exerc&iacute;cio</label><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="S&iacute;ncope" /> S&iacute;ncope</label><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="Cianose" /> Cianose</label><label style="display: block; margin-bottom: 5px;"><input name="cardiovascular[]" type="checkbox" value="Tosse" /> Tosse</label></div>
<div id="cardiovascular_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Gastrointestinal:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="V&ocirc;mito" /> V&ocirc;mito</label><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="Regurgita&ccedil;&atilde;o" /> Regurgita&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="Diarreia" /> Diarreia</label><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="Dor abdominal" /> Dor abdominal</label><label style="display: block; margin-bottom: 5px;"><input name="gastrointestinal[]" type="checkbox" value="Sialorreia" /> Sialorreia</label></div>
<div id="gastrointestinal_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Geniturin&aacute;rio:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Dis&uacute;ria" /> Dis&uacute;ria</label><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Estrang&uacute;ria" /> Estrang&uacute;ria</label><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Polaci&uacute;ria" /> Polaci&uacute;ria</label><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Hemat&uacute;ria" /> Hemat&uacute;ria</label><label style="display: block; margin-bottom: 5px;"><input name="geniturinario[]" type="checkbox" value="Secre&ccedil;&atilde;o" /> Secre&ccedil;&atilde;o</label></div>
<div id="geniturinario_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Dermatol&oacute;gico/otol&oacute;gico:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Prurido" /> Prurido</label><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Alopecia" /> Alopecia</label><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Eritema" /> Eritema</label><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Les&otilde;es" /> Les&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="dermatologico[]" type="checkbox" value="Otite" /> Otite</label></div>
<div id="dermatologico_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Neurol&oacute;gico:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Convuls&atilde;o" /> Convuls&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Ataxia" /> Ataxia</label><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Head tilt" /> Head tilt</label><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Altera&ccedil;&atilde;o de consci&ecirc;ncia" /> Altera&ccedil;&atilde;o de consci&ecirc;ncia</label><label style="display: block; margin-bottom: 5px;"><input name="neurologico[]" type="checkbox" value="Paresia/paralisia" /> Paresia/paralisia</label></div>
<div id="neurologico_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Locomotor:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Claudica&ccedil;&atilde;o" /> Claudica&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Rigidez" /> Rigidez</label><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Dificuldade para levantar" /> Dificuldade para levantar</label><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Dor &agrave; palpa&ccedil;&atilde;o" /> Dor &agrave; palpa&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="locomotor[]" type="checkbox" value="Trauma" /> Trauma</label></div>
<div id="locomotor_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Oft&aacute;lmico:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Secre&ccedil;&atilde;o" /> Secre&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Blefaroespasmo" /> Blefaroespasmo</label><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Hiperemia" /> Hiperemia</label><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Opacidade" /> Opacidade</label><label style="display: block; margin-bottom: 5px;"><input name="oftalmico[]" type="checkbox" value="Trauma" /> Trauma</label></div>
<div id="oftalmico_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 250px; min-width: 250px;">
<div style="padding: 12px; border: 1px solid #e1e7e4; border-radius: 9px; background: #fafcfb;">
<h3 style="margin: 0 0 8px; padding-bottom: 6px; border-bottom: 1px solid #dce4e0; color: #052d25; font: 700 15px Georgia,serif;">Reprodutivo:</h3>
<div style="margin-bottom: 8px;"><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Sem altera&ccedil;&otilde;es" /> Sem altera&ccedil;&otilde;es</label><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Cio" /> Cio</label><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Gesta&ccedil;&atilde;o" /> Gesta&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Secre&ccedil;&atilde;o" /> Secre&ccedil;&atilde;o</label><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Altera&ccedil;&atilde;o mam&aacute;ria" /> Altera&ccedil;&atilde;o mam&aacute;ria</label><label style="display: block; margin-bottom: 5px;"><input name="reprodutivo[]" type="checkbox" value="Altera&ccedil;&atilde;o genital" /> Altera&ccedil;&atilde;o genital</label></div>
<div id="reprodutivo_obs" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 38px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
</fieldset><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">5. Conclus&atilde;o e planejamento</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Registre a hip&oacute;tese principal, os diferenciais, exames, conduta, orienta&ccedil;&otilde;es, retorno e pend&ecirc;ncias. Relacione os exames &agrave; finalidade cl&iacute;nica e separe os diferenciais por v&iacute;rgulas.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Suspeita principal:</strong>
<div id="suspeita-principal" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 42px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Diagn&oacute;sticos diferenciais:</strong>
<div id="diferenciais" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 42px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Gravidade:</strong>
<div><label style="display: inline-flex; margin: 0 8px 7px 0; padding: 7px 9px; border: 1px solid #d2dad6; border-radius: 7px; background: #fafcfb; font-weight: bold; align-items: center;"><input style="margin: 0 6px 0 0;" name="gravidade" type="radio" value="Sem gravidade" /> Sem gravidade</label><label style="display: inline-flex; margin: 0 8px 7px 0; padding: 7px 9px; border: 1px solid #d2dad6; border-radius: 7px; background: #fafcfb; font-weight: bold; align-items: center;"><input style="margin: 0 6px 0 0;" name="gravidade" type="radio" value="Leve" /> Leve</label><label style="display: inline-flex; margin: 0 8px 7px 0; padding: 7px 9px; border: 1px solid #d2dad6; border-radius: 7px; background: #fafcfb; font-weight: bold; align-items: center;"><input style="margin: 0 6px 0 0;" name="gravidade" type="radio" value="Moderada" /> Moderada</label><label style="display: inline-flex; margin: 0 8px 7px 0; padding: 7px 9px; border: 1px solid #d2dad6; border-radius: 7px; background: #fafcfb; font-weight: bold; align-items: center;"><input style="margin: 0 6px 0 0;" name="gravidade" type="radio" value="Grave" /> Grave</label><label style="display: inline-flex; margin: 0 8px 7px 0; padding: 7px 9px; border: 1px solid #d2dad6; border-radius: 7px; background: #fafcfb; font-weight: bold; align-items: center;"><input style="margin: 0 6px 0 0;" name="gravidade" type="radio" value="Emergencial" /> Emergencial</label></div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Exames indicados ou realizados:</strong>
<div id="exames" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Conduta:</strong>
<div id="conduta" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Orienta&ccedil;&otilde;es ao respons&aacute;vel:</strong>
<div id="orientacoes" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Retorno e pend&ecirc;ncias:</strong>
<div id="retorno" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 58px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start;">
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Progn&oacute;stico:</strong><select id="prognostico" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; height: 38px;" name="prognostico">
<option value="">Selecione...</option>
<option value="Favor&aacute;vel">Favor&aacute;vel</option>
<option value="Reservado">Reservado</option>
<option value="Desfavor&aacute;vel">Desfavor&aacute;vel</option>
<option value="Dependente de investiga&ccedil;&atilde;o">Dependente de investiga&ccedil;&atilde;o</option>
<option value="N&atilde;o definido">N&atilde;o definido</option>
</select></div>
</div>
<div style="flex: 1 0 290px; min-width: 290px;">
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Data sugerida para retorno:</strong><input id="data-retorno" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box;" name="data_retorno" type="date" /></div>
</div>
</div>
</fieldset><fieldset style="min-width: 0; margin: 0 0 18px; padding: 14px; border: 1px solid #e1e7e4; border-radius: 10px; background: #fff; box-sizing: border-box;"><legend style="padding: 7px 13px; border-radius: 7px; background: #052d25; color: #c0f6ff; font: 700 16px Georgia,serif;">6. Anota&ccedil;&otilde;es e detalhes adicionais</legend>
<p style="margin: 0 0 12px; color: #61706b; font-size: 13px; line-height: 1.4;">Expanda informa&ccedil;&otilde;es relevantes ou registre pontos que possam auxiliar no desenvolvimento do caso.</p>
<div style="margin: 0 0 12px;"><strong style="display: block; margin-bottom: 5px; color: #052d25;">Espa&ccedil;o livre ao veterin&aacute;rio:</strong>
<div id="anotacoes-adicionais" style="width: 100%; padding: 8px; border: 1px solid #c9d2ce; border-radius: 7px; background: #fcfdfc; font: inherit; box-sizing: border-box; min-height: 92px; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; cursor: text;"></div>
</div>
</fieldset></form></div>
</body></html>`;

  const estado = {
    ativo: false,
    manual: false,
    modeloId: null,
    editor: null,
    editorContainer: null,
    conteudoOriginal: "",
    raiz: null,
    consultaId: "",
    animalId: "",
    ultimoCliqueSalvar: 0
  };

  const escaparHtml = valor => String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const textoLimpo = valor => String(valor ?? "").replace(/\s+/g, " ").trim();

  function obterTextarea() {
    return document.querySelector('textarea[name="data[Consulta][conteudo]"]');
  }

  function obterEditor() {
    const textarea = obterTextarea();
    if (!textarea || !PAGE.tinymce) return null;
    return PAGE.tinymce.get(textarea.id) || null;
  }

  function contextoAtual() {
    const form = obterTextarea()?.closest("form");
    return {
      form,
      consultaId: form?.querySelector('input[name="data[Consulta][idPT]"]')?.value || "nova",
      animalId: form?.querySelector('input[name="data[Consulta][idAnimal]"]')?.value || "sem-animal"
    };
  }

  function chaveRascunho() {
    const ctx = contextoAtual();
    const animalId = estado.animalId || ctx.animalId;
    const consultaId = estado.consultaId || ctx.consultaId;
    return `${DRAFT_PREFIX}${animalId}:${consultaId}`;
  }

  function codificar(dados) {
    const bytes = new TextEncoder().encode(JSON.stringify(dados));
    let binario = "";
    bytes.forEach(byte => { binario += String.fromCharCode(byte); });
    return btoa(binario);
  }

  function decodificar(valor) {
    const binario = atob(valor.trim());
    const bytes = Uint8Array.from(binario, caractere => caractere.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function observarRequisicoes() {
    const XHR = PAGE.XMLHttpRequest;
    if (XHR?.prototype && !XHR.prototype.__agoraAnamneseObservado) {
      const abrirOriginal = XHR.prototype.open;
      const enviarOriginal = XHR.prototype.send;

      XHR.prototype.open = function (metodo, url, ...restante) {
        this.__agoraUrl = String(url || "");
        this.__agoraMetodo = String(metodo || "GET").toUpperCase();
        return abrirOriginal.call(this, metodo, url, ...restante);
      };

      XHR.prototype.send = function (...args) {
        const url = this.__agoraUrl || "";
        this.addEventListener("load", () => tratarRespostaRede(url, this));
        return enviarOriginal.apply(this, args);
      };

      XHR.prototype.__agoraAnamneseObservado = true;
    }

    if (typeof PAGE.fetch === "function" && !PAGE.fetch.__agoraAnamneseObservado) {
      const fetchOriginal = PAGE.fetch;
      const fetchObservado = async function (entrada, opcoes) {
        const url = typeof entrada === "string" ? entrada : entrada?.url || "";
        const resposta = await fetchOriginal.call(this, entrada, opcoes);
        tratarRespostaFetch(url, resposta.clone());
        return resposta;
      };
      fetchObservado.__agoraAnamneseObservado = true;
      PAGE.fetch = fetchObservado;
    }
  }

  function modeloDaUrl(url) {
    try {
      const endereco = new URL(url, location.origin);
      if (!endereco.pathname.endsWith("/modelos_consulta/exibir")) return null;
      return endereco.searchParams.get("idModeloConsulta");
    } catch { return null; }
  }

  function ehUrlSalvar(url) {
    try {
      return new URL(url, location.origin).pathname.endsWith("/veterinario/consultas/salvar");
    } catch { return false; }
  }

  function tratarRespostaRede(url, xhr) {
    const modeloId = modeloDaUrl(url);
    if (modeloId !== null) {
      estado.modeloId = modeloId;
      if (MODELOS_ESTRUTURADOS.has(modeloId)) agendarAtivacao("modelo");
      else desativarFicha({ restaurarEditor: false });
    }

    if (ehUrlSalvar(url) && xhr.status >= 200 && xhr.status < 300) {
      try {
        const resposta = JSON.parse(xhr.responseText);
        if (resposta?.status === true) limparRascunho();
      } catch { /* Resposta não JSON: o Ciplex continua responsável pelo fluxo. */ }
    }
  }

  async function tratarRespostaFetch(url, resposta) {
    const modeloId = modeloDaUrl(url);
    if (modeloId !== null) {
      estado.modeloId = modeloId;
      if (MODELOS_ESTRUTURADOS.has(modeloId)) agendarAtivacao("modelo");
      else desativarFicha({ restaurarEditor: false });
    }
    if (ehUrlSalvar(url) && resposta.ok) {
      try {
        const dados = await resposta.json();
        if (dados?.status === true) limparRascunho();
      } catch { /* Sem ação. */ }
    }
  }

  function agendarAtivacao(origem) {
    let tentativas = 0;
    const tentar = () => {
      tentativas += 1;
      const editor = obterEditor();
      if (editor?.initialized) {
        if (origem === "modelo") {
          setTimeout(() => ativarFicha({ origem }), 180);
        } else {
          ativarFicha({ origem });
        }
      } else if (tentativas < 40) {
        setTimeout(tentar, 125);
      }
    };
    setTimeout(tentar, 80);
  }

  function localizarPayload(html) {
    const documento = new DOMParser().parseFromString(html || "", "text/html");
    const marcador = documento.querySelector(`[${MARCADOR}="1"]`);
    if (!marcador) return null;
    try { return decodificar(marcador.textContent); }
    catch (erro) {
      console.error("[Anamnese estruturada] Marcador inválido.", erro);
      return null;
    }
  }

  function criarInterface() {
    const documentoTemplate = new DOMParser().parseFromString(TEMPLATE_HTML, "text/html");
    const blocoOriginal = documentoTemplate.body.firstElementChild;
    if (!blocoOriginal) throw new Error("O modelo clínico incorporado está vazio.");

    const formularioInterno = blocoOriginal.querySelector("form");
    if (formularioInterno) {
      const substituto = documentoTemplate.createElement("div");
      substituto.innerHTML = formularioInterno.innerHTML;
      formularioInterno.replaceWith(substituto);
    }

    const raiz = document.createElement("section");
    raiz.id = ROOT_ID;
    raiz.innerHTML = `
      <style>
        #${ROOT_ID}{position:relative;margin:0 0 14px;font-family:Arial,sans-serif}
        #${ROOT_ID} .agora-toolbar{position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;
          align-items:center;gap:10px;margin-bottom:10px;padding:9px 11px;border:1px solid #d7dfdc;border-radius:8px;
          background:#f6f8f7;box-shadow:0 2px 8px #0001}
        #${ROOT_ID} .agora-status{color:#52635e;font-size:12px}
        #${ROOT_ID} .agora-manual{border:1px solid #9ca9a5;border-radius:6px;padding:7px 10px;background:#fff;
          color:#364943;font-weight:700;cursor:pointer}
        #${ROOT_ID} textarea.agora-campo-texto{display:block;resize:vertical;line-height:1.4}
        #${ROOT_ID} input:focus,#${ROOT_ID} textarea:focus,#${ROOT_ID} select:focus{outline:2px solid #c0f6ff;border-color:#052d25}
        #${ROOT_ID} .agora-aviso-rascunho{margin:0 0 10px;padding:9px 11px;border-radius:7px;background:#fff4d5;
          color:#6b5413;font-size:12px}
      </style>
      <div class="agora-toolbar">
        <span class="agora-status">Ficha estruturada · modelo 1771</span>
        <button type="button" class="agora-manual">Preenchimento manual</button>
      </div>
      <div class="agora-aviso-rascunho" hidden></div>
      <div class="agora-template"></div>`;

    raiz.querySelector(".agora-template").appendChild(document.importNode(blocoOriginal, true));
    converterCamposTexto(raiz);
    prepararCampos(raiz);
    raiz.querySelector(".agora-manual").addEventListener("click", ativarModoManual);
    raiz.addEventListener("input", salvarRascunho);
    raiz.addEventListener("change", evento => {
      const campo = evento.target;
      if (campo.type === "radio" && campo.checked) {
        raiz.querySelectorAll(`[data-agora-chave="${CSS.escape(campo.dataset.agoraChave)}"]`).forEach(outro => {
          if (outro !== campo && outro.type === "radio") outro.checked = false;
        });
      }
      salvarRascunho();
    });
    return raiz;
  }

  function converterCamposTexto(raiz) {
    raiz.querySelectorAll('div[id][style*="cursor: text"]').forEach(div => {
      const textarea = document.createElement("textarea");
      [...div.attributes].forEach(atributo => {
        if (atributo.name !== "contenteditable") textarea.setAttribute(atributo.name, atributo.value);
      });
      textarea.classList.add("agora-campo-texto");
      textarea.name = `agora[${div.id}]`;
      textarea.value = div.textContent.trim();
      div.replaceWith(textarea);
    });
  }

  function chaveCampo(elemento) {
    const nome = elemento.getAttribute("name") || "";
    if (nome.startsWith("agora[") && nome.endsWith("]")) return nome.slice(6, -1);
    return nome.replace(/\[\]$/, "") || elemento.id || null;
  }

  function inferirRotulo(elemento, chave) {
    if (elemento.type === "checkbox") {
      const cartao = elemento.closest('div[style*="padding: 12px"]');
      const titulo = cartao?.querySelector("h3");
      if (titulo) return textoLimpo(titulo.textContent).replace(/:$/, "");
    }

    let atual = elemento.parentElement;
    for (let nivel = 0; atual && nivel < 5; nivel += 1, atual = atual.parentElement) {
      const fortes = [...atual.children].filter(filho => filho.matches?.("strong"));
      if (fortes[0]) return textoLimpo(fortes[0].textContent).replace(/:$/, "");
      const h3 = [...atual.children].find(filho => filho.matches?.("h3"));
      if (h3) {
        const base = textoLimpo(h3.textContent).replace(/:$/, "");
        return chave.endsWith("_obs") ? `${base} — observações` : base;
      }
    }

    return chave.replace(/[-_]/g, " ").replace(/\b\w/g, letra => letra.toUpperCase());
  }

  function prepararCampos(raiz) {
    raiz.querySelectorAll("fieldset").forEach((fieldset, indice) => {
      const secao = textoLimpo(fieldset.querySelector("legend")?.textContent) || `Seção ${indice + 1}`;
      fieldset.querySelectorAll("input, select, textarea").forEach(campo => {
        const chave = chaveCampo(campo);
        if (!chave) return;
        campo.dataset.agoraChave = chave;
        campo.dataset.agoraSecao = secao;
        campo.dataset.agoraRotulo = inferirRotulo(campo, chave);
        /* Os controles são apenas visuais: nunca devem entrar no POST nativo do Ciplex. */
        campo.removeAttribute("name");
        if (campo.id) campo.id = `agora-${campo.id}`;
      });
    });
  }

  function ativarFicha({ origem }) {
    const editor = obterEditor();
    if (!editor) return;
    const conteudo = editor.getContent({ format: "raw" }) || "";
    const payload = localizarPayload(conteudo);

    if (origem !== "modelo" && !payload) return;
    if (estado.ativo && estado.editor === editor) {
      if (payload) aplicarValores(payload.valores || {});
      return;
    }

    desativarFicha({ restaurarEditor: false });
    estado.editor = editor;
    estado.editorContainer = editor.getContainer();
    estado.conteudoOriginal = conteudo;
    estado.manual = false;
    const ctx = contextoAtual();
    estado.consultaId = ctx.consultaId;
    estado.animalId = ctx.animalId;

    try {
      estado.raiz = criarInterface();
      estado.editorContainer.parentNode.insertBefore(estado.raiz, estado.editorContainer);
      estado.editorContainer.style.display = "none";
      estado.ativo = true;
      if (payload) aplicarValores(payload.valores || {});
      else restaurarRascunhoSeExistir();
    } catch (erro) {
      console.error("[Anamnese estruturada] Falha ao criar interface.", erro);
      estado.editorContainer.style.display = "";
      estado.ativo = false;
      alert(`Não foi possível abrir a ficha estruturada.\n\n${erro.message}`);
    }
  }

  function desativarFicha({ restaurarEditor = false } = {}) {
    if (restaurarEditor && estado.editor && estado.conteudoOriginal !== undefined) {
      estado.editor.setContent(estado.conteudoOriginal || "");
      estado.editor.save();
    }
    estado.raiz?.remove();
    document.getElementById("agora-voltar-estruturado")?.remove();
    if (estado.editorContainer) estado.editorContainer.style.display = "";
    estado.ativo = false;
    estado.manual = false;
    estado.raiz = null;
    estado.editor = null;
    estado.editorContainer = null;
  }

  function ativarModoManual() {
    if (!estado.ativo || estado.manual) return;
    const valores = coletarValores();
    const preenchidos = Object.values(valores).some(valor => Array.isArray(valor) ? valor.length : String(valor || "").trim());
    if (preenchidos && !confirm(
      "O salvamento passará a usar o editor manual do Ciplex. Os dados da ficha estruturada não serão incluídos enquanto este modo estiver ativo."
    )) return;

    salvarRascunho();
    estado.manual = true;
    estado.raiz.style.display = "none";
    estado.editorContainer.style.display = "";
    estado.editor.setContent(estado.conteudoOriginal || "");
    estado.editor.save();

    const botaoVoltar = document.createElement("button");
    botaoVoltar.type = "button";
    botaoVoltar.id = "agora-voltar-estruturado";
    botaoVoltar.className = "btn btn-white btn-round btn-minier";
    botaoVoltar.textContent = "Voltar ao formulário estruturado";
    botaoVoltar.style.marginBottom = "8px";
    botaoVoltar.addEventListener("click", () => {
      estado.conteudoOriginal = estado.editor.getContent({ format: "raw" });
      estado.manual = false;
      estado.editorContainer.style.display = "none";
      estado.raiz.style.display = "";
      botaoVoltar.remove();
    });
    estado.editorContainer.parentNode.insertBefore(botaoVoltar, estado.editorContainer);
  }

  function coletarValores() {
    const valores = {};
    if (!estado.raiz) return valores;
    const campos = [...estado.raiz.querySelectorAll("[data-agora-chave]")];
    const processados = new Set();

    campos.forEach(campo => {
      const chave = campo.dataset.agoraChave;
      if (processados.has(chave)) return;
      processados.add(chave);
      const grupo = campos.filter(item => item.dataset.agoraChave === chave);
      if (campo.type === "checkbox") valores[chave] = grupo.filter(item => item.checked).map(item => item.value);
      else if (campo.type === "radio") valores[chave] = grupo.find(item => item.checked)?.value || "";
      else valores[chave] = campo.value || "";
    });
    return valores;
  }

  function aplicarValores(valores) {
    if (!estado.raiz || !valores) return;
    estado.raiz.querySelectorAll("[data-agora-chave]").forEach(campo => {
      const valor = valores[campo.dataset.agoraChave];
      if (campo.type === "checkbox") campo.checked = Array.isArray(valor) && valor.includes(campo.value);
      else if (campo.type === "radio") campo.checked = valor === campo.value;
      else campo.value = valor ?? "";
    });
  }

  function metadadosCampos() {
    const mapa = new Map();
    estado.raiz?.querySelectorAll("[data-agora-chave]").forEach(campo => {
      const chave = campo.dataset.agoraChave;
      if (!mapa.has(chave)) mapa.set(chave, {
        chave,
        secao: campo.dataset.agoraSecao,
        rotulo: campo.dataset.agoraRotulo,
        tipo: campo.type
      });
    });
    return [...mapa.values()];
  }

  function gerarConteudoClinico() {
    const valores = coletarValores();
    const metadados = metadadosCampos();
    const secoes = new Map();

    metadados.forEach(meta => {
      const valor = valores[meta.chave];
      const preenchido = Array.isArray(valor) ? valor.length > 0 : String(valor || "").trim() !== "";
      if (!preenchido) return;
      if (!secoes.has(meta.secao)) secoes.set(meta.secao, []);
      const exibicao = Array.isArray(valor) ? valor.join(", ") : valor;
      secoes.get(meta.secao).push(`<p><strong>${escaparHtml(meta.rotulo)}:</strong> ${escaparHtml(exibicao).replace(/\n/g, "<br>")}</p>`);
    });

    const corpo = [...secoes.entries()].map(([titulo, itens]) =>
      `<section><h3>${escaparHtml(titulo)}</h3>${itens.join("")}</section>`
    ).join("") || "<p>Ficha clínica sem campos preenchidos.</p>";

    const payload = {
      tipo: "agora-anamnese-clinica",
      schema: VERSAO_SCHEMA,
      modeloCiplex: estado.modeloId || "1771",
      salvoEm: new Date().toISOString(),
      valores
    };

    return `<div data-agora-prontuario="1">${corpo}</div>` +
      `<div ${MARCADOR}="1" data-versao="${VERSAO_SCHEMA}" style="display:none">${codificar(payload)}</div>`;
  }

  function salvarRascunho() {
    if (!estado.ativo || estado.manual) return;
    try {
      localStorage.setItem(chaveRascunho(), JSON.stringify({
        salvoEm: new Date().toISOString(),
        valores: coletarValores()
      }));
    } catch (erro) { console.warn("[Anamnese estruturada] Rascunho não salvo.", erro); }
  }

  function restaurarRascunhoSeExistir() {
    try {
      const bruto = localStorage.getItem(chaveRascunho());
      if (!bruto) return;
      const rascunho = JSON.parse(bruto);
      if (!rascunho?.valores) return;
      const aviso = estado.raiz.querySelector(".agora-aviso-rascunho");
      aviso.hidden = false;
      aviso.innerHTML = `Há um rascunho local desta ficha. <button type="button" class="agora-restaurar">Restaurar</button>
        <button type="button" class="agora-descartar">Descartar</button>`;
      aviso.querySelector(".agora-restaurar").addEventListener("click", () => {
        aplicarValores(rascunho.valores); aviso.hidden = true;
      });
      aviso.querySelector(".agora-descartar").addEventListener("click", () => {
        localStorage.removeItem(chaveRascunho()); aviso.hidden = true;
      });
    } catch { /* Rascunho inválido é ignorado. */ }
  }

  function limparRascunho() {
    try { localStorage.removeItem(chaveRascunho()); }
    catch { /* Sem ação. */ }
  }

  function prepararSalvamento(evento) {
    const botao = evento.target.closest?.("button.salvarFechar");
    if (!botao || !estado.ativo || estado.manual) return;
    const form = obterTextarea()?.closest("form");
    if (!form || !form.contains(botao)) return;

    try {
      const conteudo = gerarConteudoClinico();
      estado.editor.setContent(conteudo);
      estado.editor.save();
      const textarea = obterTextarea();
      textarea.value = conteudo;
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      textarea.dispatchEvent(new Event("change", { bubbles: true }));
      salvarRascunho();
      estado.ultimoCliqueSalvar = Date.now();
    } catch (erro) {
      evento.preventDefault();
      evento.stopImmediatePropagation();
      console.error("[Anamnese estruturada] Salvamento interrompido.", erro);
      alert(`A ficha não pôde ser preparada e não foi salva.\n\n${erro.message}`);
    }
  }

  function detectarEdicaoEstruturada() {
    if (estado.ativo) return;
    const editor = obterEditor();
    if (!editor?.initialized) return;
    const conteudo = editor.getContent({ format: "raw" }) || "";
    if (localizarPayload(conteudo)) agendarAtivacao("edicao");
  }

  document.addEventListener("click", prepararSalvamento, true);
  observarRequisicoes();
  setInterval(detectarEdicaoEstruturada, 700);
})();
