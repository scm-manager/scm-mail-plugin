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

import React, { FC, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { Link } from "@scm-manager/ui-types";
import { Modal, Button, Notification, InputField, Level } from "@scm-manager/ui-components";
import { apiClient, validation as validator } from "@scm-manager/ui-components";
import { MailConfiguration } from "./MailConfiguration";

type Props = {
  configuration: MailConfiguration;
};


const StretchedLevel = styled(Level)`
  align-items: stretch;
  margin-bottom: 1rem !important; // same margin as field
`;

const FullWidthInputField = styled(InputField)`
  width: 100%;
  margin-right: 1.5rem;
`;

const AlignFlexEndDiv = styled.div`
  align-self: flex-end;
`;

const MailConfigurationTest: FC<Props> = ({ configuration }) => {
  const [t] = useTranslation("plugins");
  const [showModal, setShowModal] = useState(false);
  const [failure, setFailure] = useState<Error | undefined>(undefined);
  const [mail, setMail] = useState("");
  const [loading, setLoading] = useState(false);
  const [mailValidationError, setMailValidationError] = useState<boolean>(false);

  const updateEmail = (value: string) => {
    setMailValidationError(!validator.isMailValid(value));
    setMail(value);
  };

  const testConfiguration = () => {
    const configLink = (configuration._links.test as Link).href + "?to=" + mail;

    setLoading(true);

    return apiClient
      .post(configLink, configuration)
      .then(() => {
        setShowModal(true);
        setFailure(undefined);
        setLoading(false);
      })
      .catch(err => {
        setShowModal(true);
        setFailure(err);
        setLoading(false);
      });
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const renderModalContent = () => {
    return (
      <Notification type={failure ? "danger" : "success"}>
        {failure ? t("scm-mail-plugin.test.error") : t("scm-mail-plugin.test.success")}
      </Notification>
    );
  };

  const renderModal = () => {
    const footer = (
      <div className="field is-grouped">
        <p className="control">
          <Button label={t("scm-mail-plugin.test.close")} action={() => closeModal()} />
        </p>
      </div>
    );

    return (
      <Modal
        title={t("scm-mail-plugin.test.title")}
        closeFunction={() => closeModal()}
        body={renderModalContent()}
        footer={footer}
        active={true}
      />
    );
  };

  let modal = null;
  if (showModal) {
    modal = renderModal();
  }

  return (
    <>
      {modal}
      <hr />
      <StretchedLevel
        children={
          <FullWidthInputField
            label={t("scm-mail-plugin.test.title")}
            placeholder={t("scm-mail-plugin.test.input")}
            type="email"
            validationError={mailValidationError}
            onChange={updateEmail}
            errorMessage={t("scm-mail-plugin.mailValidationError")}
          />
        }
        right={
          <AlignFlexEndDiv className="field">
            <Button label={t("scm-mail-plugin.test.button")} action={testConfiguration} loading={loading} />
          </AlignFlexEndDiv>
        }
      />
    </>
  );
};

export default MailConfigurationTest;
