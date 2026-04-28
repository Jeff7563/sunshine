package authservice

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// IntranetService จัดการการเรียก Intranet API
type IntranetService struct {
	IntranetURL string
	GenURL      string
	Token       string
	HTTPClient  *http.Client
}

// NewIntranetService สร้าง IntranetService ใหม่
func NewIntranetService() *IntranetService {
	token := os.Getenv("INTRANET_ACC_TOKEN")
	if token == "" {
		token = os.Getenv("INTRANET_TOKEN")
	}
	if token == "" {
		token = os.Getenv("intranet_token")
	}

	intranetURL := os.Getenv("INTRANET_API_URL")
	if intranetURL == "" {
		intranetURL = "https://intra.ungkuiheng.com/intranet/api_intranet/api_acc.php"
	}

	genURL := os.Getenv("INTRANET_GEN_URL")
	if genURL == "" {
		genURL = strings.Replace(intranetURL, "api_acc.php", "gen.php", 1)
	}

	return &IntranetService{
		IntranetURL: intranetURL,
		GenURL:      genURL,
		Token:       token,
		HTTPClient:  &http.Client{Timeout: 6 * time.Second},
	}
}

type intranetGenResponse struct {
	Status   string `json:"status"`
	Token    string `json:"token"`
	Username string `json:"username"`
	Error    string `json:"error"`
}

type intranetTokenClaims struct {
	UserID  int    `json:"user_id"`
	AccUser string `json:"acc_user"`
	Role    string `json:"role"`
}

// IntranetAccountResponse แทนข้อมูล account จาก Intranet
type IntranetAccountResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    struct {
		AccID          int    `json:"acc_id"`
		AccUser        string `json:"acc_user"`
		AccFname       string `json:"acc_fname"`
		AccLname       string `json:"acc_lname"`
		AccStatus      string `json:"acc_status"`
		AccDuty        string `json:"acc_duty"`
		AccTel         string `json:"acc_tel"`
		Email          string `json:"email"`
		GroupComID_acc int    `json:"group_com_id_acc"`
		BranchID       int    `json:"branch_id"`
		PositionID     int    `json:"position_id"`
		DepID          int    `json:"dep_id"`
		UkhID          int    `json:"ukh_id"`
		IDCard         string `json:"id_card"`
		AccSex         string `json:"acc_sex"`
		PreName_acc    int    `json:"pre_name_acc"`
		NickName_acc   string `json:"nick_name_acc"`
		AccLine        string `json:"acc_line"`
		AccFacebook    string `json:"acc_facebook"`
		AccPicShowName string `json:"acc_pic_show_name"`
		AccPicPath     string `json:"acc_pic_path"`
		AccAddress     string `json:"acc_address"`
		AccAddressNow  string `json:"acc_address_now"`
		OnOff          string `json:"on_off"`
		OffStatus      string `json:"off_status"`
		Pdpa_acc       int    `json:"pdpa_acc"`
		Signature_acc  string `json:"signature_acc"`
		BankID         string `json:"bank_id"`
		BankName       string `json:"bank_name"`
		Role           string `json:"role"`
	} `json:"data"`
}

// VerifyToken ตรวจสอบ token กับ Intranet API
func (s *IntranetService) VerifyToken() (*IntranetAccountResponse, error) {
	if s.Token == "" {
		return nil, fmt.Errorf("intranet token not configured")
	}

	// สร้าง request ไปยัง Intranet API
	url := fmt.Sprintf("%s?token=%s", s.IntranetURL, s.Token)
	resp, err := s.HTTPClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("intranet API returned status %d: %s", resp.StatusCode, string(body))
	}

	var result IntranetAccountResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("failed to decode intranet response: %v", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("intranet verification failed: %s", result.Message)
	}

	return &result, nil
}

// VerifyTokenWithCustomToken ตรวจสอบ token ที่ส่งมา
func (s *IntranetService) VerifyTokenWithCustomToken(token string) (*IntranetAccountResponse, error) {
	if token == "" {
		return nil, fmt.Errorf("token is empty")
	}

	url := fmt.Sprintf("%s?token=%s", s.IntranetURL, token)
	resp, err := s.HTTPClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("intranet API returned status %d: %s", resp.StatusCode, string(body))
	}

	var result IntranetAccountResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("failed to decode intranet response: %v", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("intranet verification failed: %s", result.Message)
	}

	return &result, nil
}

// VerifyUserCredentials ตรวจสอบ username/password กับ Intranet API
func (s *IntranetService) VerifyUserCredentials(username, password string) (*IntranetAccountResponse, error) {
	if username == "" || password == "" {
		return nil, fmt.Errorf("username or password is empty")
	}

	genResp, err := s.requestTokenByCredentials(username, password)
	if err != nil {
		return nil, err
	}

	claims, err := parseIntranetTokenClaims(genResp.Token)
	if err != nil {
		return nil, fmt.Errorf("failed to parse intranet token: %w", err)
	}

	accUser := claims.AccUser
	if accUser == "" {
		accUser = genResp.Username
	}
	if accUser == "" {
		accUser = username
	}

	if claims.UserID == 0 {
		return nil, fmt.Errorf("intranet token missing user_id")
	}

	result := &IntranetAccountResponse{Success: true, Message: "success"}
	result.Data.AccID = claims.UserID
	result.Data.AccUser = accUser
	result.Data.Role = claims.Role

	return result, nil

}

func (s *IntranetService) requestTokenByCredentials(username, password string) (*intranetGenResponse, error) {
	attemptErrors := make([]string, 0, 4)
	for _, genURL := range s.candidateGenURLs() {
		genResp, postErr := s.requestTokenPOST(genURL, username, password)
		if postErr == nil {
			return genResp, nil
		}

		// Fallback สำหรับ endpoint ที่รองรับเฉพาะ GET
		genResp, getErr := s.requestTokenGET(genURL, username, password)
		if getErr == nil {
			return genResp, nil
		}
		attemptErrors = append(attemptErrors, fmt.Sprintf("%s (POST: %v, GET: %v)", sanitizeURLForError(genURL), postErr, getErr))
	}

	if len(attemptErrors) > 0 {
		return nil, fmt.Errorf(strings.Join(attemptErrors, "; "))
	}

	return nil, fmt.Errorf("intranet login failed")
}

func (s *IntranetService) requestTokenPOST(genURL, username, password string) (*intranetGenResponse, error) {
	payload := map[string]string{
		"AccUser": username,
		"AccPass": password,
	}
	body, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("failed to encode intranet request: %w", err)
	}

	req, err := http.NewRequest(http.MethodPost, genURL, bytes.NewBuffer(body))
	if err != nil {
		return nil, fmt.Errorf("failed to create intranet request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.HTTPClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	return parseGenResponse(resp)
}

func (s *IntranetService) requestTokenGET(genURL, username, password string) (*intranetGenResponse, error) {
	values := url.Values{}
	values.Set("AccUser", username)
	values.Set("AccPass", password)

	var requestURL string
	if strings.Contains(genURL, "?") {
		requestURL = genURL + "&" + values.Encode()
	} else {
		requestURL = genURL + "?" + values.Encode()
	}

	resp, err := s.HTTPClient.Get(requestURL)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	return parseGenResponse(resp)
}

func parseGenResponse(resp *http.Response) (*intranetGenResponse, error) {
	respBytes, _ := io.ReadAll(resp.Body)
	var genResp intranetGenResponse
	_ = json.Unmarshal(respBytes, &genResp)

	if resp.StatusCode != http.StatusOK {
		if genResp.Error != "" {
			return nil, fmt.Errorf("intranet login failed: %s", genResp.Error)
		}
		return nil, fmt.Errorf("intranet API returned status %d", resp.StatusCode)
	}

	if !strings.EqualFold(genResp.Status, "success") || genResp.Token == "" {
		if genResp.Error != "" {
			return nil, fmt.Errorf("intranet login failed: %s", genResp.Error)
		}
		return nil, fmt.Errorf("intranet login failed")
	}

	return &genResp, nil
}

func (s *IntranetService) candidateGenURLs() []string {
	urls := make([]string, 0, 4)
	seen := map[string]bool{}

	appendURL := func(raw string) {
		raw = strings.TrimSpace(raw)
		if raw == "" || seen[raw] {
			return
		}
		seen[raw] = true
		urls = append(urls, raw)
	}

	if list := strings.TrimSpace(os.Getenv("INTRANET_GEN_URLS")); list != "" {
		for _, u := range strings.Split(list, ",") {
			appendURL(u)
		}
	}

	genURL := s.GenURL
	if genURL == "" {
		genURL = strings.Replace(s.IntranetURL, "api_acc.php", "gen.php", 1)
	}
	appendURL(genURL)

	if strings.HasPrefix(genURL, "https://") {
		appendURL("http://" + strings.TrimPrefix(genURL, "https://"))
	}

	return urls
}

func sanitizeURLForError(raw string) string {
	parsed, err := url.Parse(raw)
	if err != nil {
		return "intranet endpoint"
	}
	if parsed.Scheme == "" || parsed.Host == "" {
		return "intranet endpoint"
	}
	return parsed.Scheme + "://" + parsed.Host + parsed.Path
}

func parseIntranetTokenClaims(tokenString string) (*intranetTokenClaims, error) {
	token, _, err := new(jwt.Parser).ParseUnverified(tokenString, jwt.MapClaims{})
	if err != nil {
		return nil, err
	}

	mapClaims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, fmt.Errorf("invalid token claims")
	}

	claims := &intranetTokenClaims{}
	if v, ok := mapClaims["user_id"].(float64); ok {
		claims.UserID = int(v)
	}
	if v, ok := mapClaims["acc_user"].(string); ok {
		claims.AccUser = v
	}
	if v, ok := mapClaims["role"].(string); ok {
		claims.Role = v
	}

	return claims, nil
}

func sanitizedHTTPError(err error) string {
	var urlErr *url.Error
	if errors.As(err, &urlErr) && urlErr != nil && urlErr.Err != nil {
		return urlErr.Err.Error()
	}
	return err.Error()
}
