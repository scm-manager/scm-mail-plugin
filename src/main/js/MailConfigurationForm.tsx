/*
 * Copyright (c) 2020 - present Cloudogu GmbH
 *
 * This program is free software: you can redistribute it and/or modify it under
 * the terms of the GNU Affero General Public License as published by the Free
 * Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the GNU Affero General Public License for more
 * details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see https://www.gnu.org/licenses/.
 */

import React, { FC, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Checkbox, DropDown, InputField, validation as validator } from "@scm-manager/ui-components";
import MailConfigurationTest from "./MailConfigurationTest";
import { MailConfiguration } from "./MailConfiguration";

type Props = {
  initialConfiguration: MailConfiguration;
  readOnly: boolean;
  onConfigurationChange: (p1: MailConfiguration, p2: boolean) => void;
  transportStrategy: string;
};


const MailConfigurationForm: FC<Props> = ({ initialConfiguration, readOnly, onConfigurationChange }) => {
  const [t] = useTranslation("plugins");
  const [state, setState] = useState<MailConfiguration & { fromFieldChanged: boolean }>({
    ...initialConfiguration,
    fromFieldChanged: false
  });

  const isStateValid = () => {
    const { host, from, port, transportStrategy } = state;
    return !!host && !!from && port > 0 && transportStrategy !== "" && validator.isMailValid(state.from);
  };

  const configChangeHandler = (value: string | boolean | number, name?: string) => {
    if (!name) return;

    setState(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  useEffect(() => {
    onConfigurationChange(state, isStateValid());
  }, [state, onConfigurationChange]);

  const renderInputField = (name: string) => {
    return (
      <div className="column is-half">
        <InputField
          name={name}
          label={t("scm-mail-plugin.form." + name)}
          disabled={false}
          value={(state as any)[name]}
          onChange={configChangeHandler}
        />
      </div>
    );
  };

  const fromFieldInvalid = () => {
    if (!state.fromFieldChanged && !state.from) {
      return false;
    } else {
      return !validator.isMailValid(state.from);
    }
  };

  const renderFromField = () => {
    return (
      <div className="column is-half">
        <InputField
          name="from"
          label={t("scm-mail-plugin.form.from")}
          disabled={false}
          value={state.from}
          onChange={(value: string, name?: string) => {
            setState(prevState => ({
              ...prevState,
              fromFieldChanged: true
            }));
            configChangeHandler(value, name);
          }}
          validationError={fromFieldInvalid()}
          errorMessage={t("scm-mail-plugin.mailValidationError")}
        />
      </div>
    );
  };

  const renderPasswordInpuField = () => {
    return (
      <div className="column is-half">
        <InputField
          type="password"
          name="password"
          label={t("scm-mail-plugin.form.password")}
          onChange={configChangeHandler}
          disabled={readOnly}
        />
      </div>
    );
  };

  const handleDropDownChange = (selection: string) => {
    setState(prevState => ({
      ...prevState,
      transportStrategy: selection
    }));
    configChangeHandler(selection, "transportStrategy");
  };

  const renderTransportStrategyDropDown = () => {
    return (
      <div className="column is-half">
        <div className="field">
          <label className="label">{t("scm-mail-plugin.form.transportStrategy")}</label>
          <div className="control">
            <DropDown
              options={["SMTP", "SMTP_TLS", "SMTPS"]}
              optionSelected={handleDropDownChange}
              preselectedOption={state.transportStrategy}
              disabled={readOnly}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderLanguageDropDown = () => {
    return (
      <div className="column is-half">
        <div className="field">
          <label className="label">{t("scm-mail-plugin.form.language")}</label>
          <div className="control">
            <DropDown
              options={[t("scm-mail-plugin.language.de"), t("scm-mail-plugin.language.en")]}
              optionValues={["de", "en"]}
              preselectedOption={state.language}
              optionSelected={selection => {
                setState(prevState => ({
                  ...prevState,
                  language: selection
                }));
                configChangeHandler(selection, "language");
              }}
              disabled={readOnly}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderCheckboxForDefaultSender = () => {
    return (
      <div className="column">
        <div className="field">
          <label className="label"> {t("scm-mail-plugin.form.defaultSender")} </label>
          <div className="control">
            <Checkbox
              label={t("scm-mail-plugin.form.defaultSenderCheck")}
              name="fromAddressAsSender"
              checked={state.fromAddressAsSender}
              onChange={(value: boolean, name?: string) => {
                configChangeHandler(value, name);
              }}
            ></Checkbox>
          </div>
        </div>
      </div>
    );
  };

  const fields = ["host", "port"].map(name => {
    return renderInputField(name);
  });

  fields.push(renderFromField());
  fields.push(renderInputField("subjectPrefix"));
  fields.push(renderInputField("username"));
  fields.push(renderPasswordInpuField());
  fields.push(renderLanguageDropDown());
  fields.push(renderTransportStrategyDropDown());
  fields.push(renderCheckboxForDefaultSender());

  return (
    <>
      <div className="columns is-multiline">{fields}</div>
      <MailConfigurationTest configuration={state} />
    </>
  );
};

export default MailConfigurationForm;
