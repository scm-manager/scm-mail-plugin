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

import React from "react";
import { useMeLink } from "@scm-manager/ui-api";
import { ConfigurationBinder as cfgBinder } from "@scm-manager/ui-components";
import { binder } from "@scm-manager/ui-extensions";
import GlobalMailConfiguration from "./GlobalMailConfiguration";
import UserMailConfigurationNavLink from "./UserMailConfigurationNavLink";
import UserMailConfigurationComponent from "./UserMailConfigurationComponent";

const mePredicate = () => {
  return useMeLink("mailConfig");
};

binder.bind("profile.setting", UserMailConfigurationNavLink, mePredicate);

const UserMailConfigurationRoute = () => ({
  path: "mail",
  element: <UserMailConfigurationComponent />,
});

binder.bind("profile.route", UserMailConfigurationRoute);

cfgBinder.bindAdminSetting("/mail", "scm-mail-plugin.navLink", "mailConfig", GlobalMailConfiguration, "email");
